import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import PayoutModel from "@/models/Payout.model";
import VendorModel from "@/models/Vendor.model"; // registers Vendor schema for .populate

export async function GET(request) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()

        const { searchParams } = request.nextUrl
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const limit = Math.min(50, parseInt(searchParams.get('limit') || '20'))
        const status = searchParams.get('status')

        const filter = { deletedAt: null }
        if (status && status !== 'all') filter.status = status

        const [payouts, total] = await Promise.all([
            PayoutModel.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate('vendor', 'storeName storeSlug contactEmail commissionRate')
                .lean(),
            PayoutModel.countDocuments(filter)
        ])

        return response(true, 200, 'Payout requests', { payouts, pagination: { page, limit, total } })
    } catch (error) {
        return catchError(error)
    }
}
