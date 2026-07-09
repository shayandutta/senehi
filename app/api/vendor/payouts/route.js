import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import PayoutModel from "@/models/Payout.model";

export async function GET(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (!vendorScope) return response(false, 403, 'Vendor not approved.')

        const { searchParams } = request.nextUrl
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const limit = Math.min(50, parseInt(searchParams.get('limit') || '10'))
        const status = searchParams.get('status')

        const filter = { vendor: vendorScope.vendorId, deletedAt: null }
        if (status && status !== 'all') filter.status = status

        const [payouts, total] = await Promise.all([
            PayoutModel.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            PayoutModel.countDocuments(filter)
        ])

        return response(true, 200, 'Payout history', { payouts, pagination: { page, limit, total } })
    } catch (error) {
        return catchError(error)
    }
}
