import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import OrderModel from "@/models/Order.model";
import PayoutModel from "@/models/Payout.model";
import VendorModel from "@/models/Vendor.model";

export async function POST(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (!vendorScope) return response(false, 403, 'Vendor not approved.')

        const existingPending = await PayoutModel.findOne({
            vendor: vendorScope.vendorId,
            status: 'pending',
            deletedAt: null
        }).lean()
        if (existingPending) return response(false, 400, 'You already have a pending payout request.')

        const [earningsResult, paidOutResult, vendor] = await Promise.all([
            OrderModel.aggregate([
                { $match: { deletedAt: null, status: { $in: ['pending', 'processing', 'shipped', 'delivered'] } } },
                { $unwind: '$products' },
                { $match: { 'products.vendor': vendorScope.vendorId } },
                { $group: { _id: null, totalEarned: { $sum: '$products.vendorEarning' } } }
            ]),
            PayoutModel.aggregate([
                { $match: { vendor: vendorScope.vendorId, status: { $in: ['approved', 'processing', 'paid'] }, deletedAt: null } },
                { $group: { _id: null, totalPaidOut: { $sum: '$amount' } } }
            ]),
            VendorModel.findById(vendorScope.vendorId).lean()
        ])

        const totalEarned = earningsResult[0]?.totalEarned ?? 0
        const totalPaidOut = paidOutResult[0]?.totalPaidOut ?? 0
        const availableBalance = Math.max(0, totalEarned - totalPaidOut)

        if (availableBalance < 1) return response(false, 400, 'No available balance to withdraw.')

        const { amount } = await request.json()
        const requestAmount = parseFloat(amount)

        if (!requestAmount || requestAmount < 1) return response(false, 400, 'Invalid withdrawal amount.')
        if (requestAmount > availableBalance) return response(false, 400, `Requested amount exceeds available balance of ₹${availableBalance.toFixed(2)}.`)

        const payout = await PayoutModel.create({
            vendor: vendorScope.vendorId,
            amount: requestAmount,
            status: 'pending',
            bankSnapshot: vendor?.bankDetails ?? {}
        })

        return response(true, 201, 'Payout request submitted.', payout)
    } catch (error) {
        return catchError(error)
    }
}
