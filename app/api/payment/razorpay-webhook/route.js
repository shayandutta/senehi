import crypto from "crypto"
import { NextResponse } from "next/server"
import { connectDB } from "@/lib/databaseConnection"
import { confirmOrder } from "@/lib/confirmOrder"
import SettingModel, { SETTING_KEYS } from "@/models/Setting.model"
import OrderModel from "@/models/Order.model"

const ok = () => NextResponse.json({ received: true })

async function getWebhookSecret() {
    try {
        await connectDB()
        const s = await SettingModel.findOne({ key: SETTING_KEYS.RAZORPAY_WEBHOOK_SECRET }).lean()
        if (s?.value) return String(s.value)
    } catch (_) {}
    return process.env.RAZORPAY_WEBHOOK_SECRET || null
}

export async function POST(request) {
    // Razorpay retries on any non-2xx, so we always answer 200 and log problems.
    try {
        const raw = await request.text()
        const signature = request.headers.get('x-razorpay-signature') || ''
        const secret = await getWebhookSecret()

        if (!secret) {
            console.log('razorpay-webhook: no secret configured')
            return ok()
        }

        const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex')
        const valid = signature.length === expected.length &&
            crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))

        if (!valid) {
            console.log('razorpay-webhook: signature mismatch')
            return ok()
        }

        const body = JSON.parse(raw)
        const event = body.event

        if (event === 'order.paid' || event === 'payment.captured') {
            const payment = body.payload?.payment?.entity
            const orderEntity = body.payload?.order?.entity
            const order_id = payment?.order_id || orderEntity?.id
            const payment_id = payment?.id || ''

            if (order_id) {
                const r = await confirmOrder({ order_id, payment_id, paymentStatus: 'paid' })
                console.log('razorpay-webhook', event, order_id, r.ok ? (r.already ? 'already-confirmed' : 'confirmed') : r.reason)
            }
        } else if (event === 'payment.failed') {
            const order_id = body.payload?.payment?.entity?.order_id
            if (order_id) await confirmOrder({ order_id, paymentStatus: 'failed' }).catch(() => {})
        } else if (event === 'refund.processed' || event === 'refund.created') {
            let order_id = body.payload?.payment?.entity?.order_id || body.payload?.refund?.entity?.order_id
            const payment_id = body.payload?.refund?.entity?.payment_id
            if (!order_id && payment_id) {
                const o = await OrderModel.findOne({ payment_id }).select('order_id').lean()
                order_id = o?.order_id
            }
            if (order_id) await confirmOrder({ order_id, paymentStatus: 'refunded' }).catch(() => {})
        }

        return ok()
    } catch (error) {
        console.log('razorpay-webhook error:', error?.message)
        return ok()
    }
}
