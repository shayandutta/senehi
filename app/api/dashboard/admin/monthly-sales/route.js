import { isAuthenticated } from "@/lib/authentication";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { getVendorScope } from "@/lib/getVendorScope";
import OrderModel from "@/models/Order.model";

export async function GET() {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const baseMatch = {
            deletedAt: null,
            status: { $in: ['processing', 'shipped', 'delivered'] },
            ...(vendorScope ? { 'products.vendor': vendorScope.vendorId } : {})
        }

        let pipeline

        if (vendorScope) {
            // Sum only this vendor's line item earnings
            pipeline = [
                { $match: baseMatch },
                { $unwind: '$products' },
                { $match: { 'products.vendor': vendorScope.vendorId } },
                {
                    $group: {
                        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                        totalSales: { $sum: '$products.vendorEarning' }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]
        } else {
            pipeline = [
                { $match: baseMatch },
                {
                    $group: {
                        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                        totalSales: { $sum: '$totalAmount' }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]
        }

        const monthlySales = await OrderModel.aggregate(pipeline)
        return response(true, 200, 'Data found', monthlySales)
    } catch (error) {
        return catchError(error)
    }
}
