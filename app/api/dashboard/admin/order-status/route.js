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

        const matchQuery = { deletedAt: null, ...(vendorScope ? { 'products.vendor': vendorScope.vendorId } : {}) }

        const orderStatus = await OrderModel.aggregate([
            { $match: matchQuery },
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { count: 1 } }
        ])

        return response(true, 200, 'Data found', orderStatus)
    } catch (error) {
        return catchError(error)
    }
}
