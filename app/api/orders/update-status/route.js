import { isAuthenticated } from "@/lib/authentication";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { getVendorScope } from "@/lib/getVendorScope";
import OrderModel from "@/models/Order.model";

export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const { _id, status } = await request.json()
        if (!_id || !status) return response(false, 400, 'Order id and status are required.')

        const orderFilter = { _id, ...(vendorScope ? { 'products.vendor': vendorScope.vendorId } : {}) }
        const orderData = await OrderModel.findOne(orderFilter)

        if (!orderData) {
            return response(false, 404, 'Order not found.')
        }

        orderData.status = status
        await orderData.save()

        return response(true, 200, 'Order status updated successfully.', orderData)

    } catch (error) {
        return catchError(error)
    }
}