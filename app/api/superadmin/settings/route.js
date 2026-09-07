import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { isAuthenticated } from "@/lib/authentication"
import SettingModel, { SETTING_KEYS } from "@/models/Setting.model"

const mask = (v) => {
    if (!v) return null
    const s = String(v)
    return s.length <= 4 ? '••••' : s.slice(0, 2) + '••••' + s.slice(-2)
}

export async function GET() {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const rows = await SettingModel.find({ key: { $in: Object.values(SETTING_KEYS) } }).lean()
        const byKey = Object.fromEntries(rows.map(r => [r.key, r.value]))

        return response(true, 200, 'Settings.', {
            razorpayWebhook: {
                url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payment/razorpay-webhook`,
                secretSet: !!byKey[SETTING_KEYS.RAZORPAY_WEBHOOK_SECRET],
                secretPreview: mask(byKey[SETTING_KEYS.RAZORPAY_WEBHOOK_SECRET]),
                events: ['order.paid', 'payment.captured', 'payment.failed'],
            },
        })
    } catch (error) {
        return catchError(error)
    }
}

export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { key, value } = await request.json()

        if (!Object.values(SETTING_KEYS).includes(key)) {
            return response(false, 400, 'Unknown setting.')
        }
        if (typeof value !== 'string' || !value.trim()) {
            return response(false, 400, 'Value is required.')
        }

        await SettingModel.updateOne(
            { key },
            { $set: { value: value.trim() } },
            { upsert: true }
        )

        return response(true, 200, 'Setting saved.')
    } catch (error) {
        return catchError(error)
    }
}
