import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import OrderModel from "@/models/Order.model";
import PayoutModel from "@/models/Payout.model";

export async function GET() {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (!vendorScope) return response(false, 403, 'Vendor not approved.')

        const [earningsResult, paidOutResult, pendingPayout] = await Promise.all([
            OrderModel.aggregate([
                { $match: { deletedAt: null, status: { $in: ['pending', 'processing', 'shipped', 'delivered'] } } },
                { $unwind: '$products' },
                { $match: { 'products.vendor': vendorScope.vendorId } },
                {
                    $group: {
                        _id: null,
                        totalEarned: { $sum: '$products.vendorEarning' },
                        totalCommission: { $sum: '$products.platformCommission' },
                        orderCount: { $addToSet: '$_id' }
                    }
                }
            ]),
            PayoutModel.aggregate([
                { $match: { vendor: vendorScope.vendorId, status: { $in: ['approved', 'processing', 'paid'] }, deletedAt: null } },
                { $group: { _id: null, totalPaidOut: { $sum: '$amount' } } }
            ]),
            PayoutModel.findOne({ vendor: vendorScope.vendorId, status: 'pending', deletedAt: null }).lean()
        ])

        const totalEarned = earningsResult[0]?.totalEarned ?? 0
        const totalCommission = earningsResult[0]?.totalCommission ?? 0
        const orderCount = earningsResult[0]?.orderCount?.length ?? 0
        const totalPaidOut = paidOutResult[0]?.totalPaidOut ?? 0
        const availableBalance = Math.max(0, totalEarned - totalPaidOut)

        return response(true, 200, 'Earnings data', {
            totalEarned,
            totalCommission,
            totalPaidOut,
            availableBalance,
            orderCount,
            hasPendingRequest: !!pendingPayout,
            pendingRequestAmount: pendingPayout?.amount ?? null
        })
    } catch (error) {
        return catchError(error)
    }
}
