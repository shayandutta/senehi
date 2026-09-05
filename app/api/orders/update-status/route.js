import { isAuthenticated } from "@/lib/authentication";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { getVendorScope } from "@/lib/getVendorScope";
import { sendMail } from "@/lib/sendMail";
import { orderStatusUpdate } from "@/email/orderStatusUpdate";
import { orderStatus } from "@/lib/utils";
import OrderModel from "@/models/Order.model";
import UserModel from "@/models/User.model";

export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const { _id, status } = await request.json()
        if (!_id || !status) return response(false, 400, 'Order id and status are required.')
        if (!orderStatus.includes(status)) return response(false, 400, 'Invalid status.')

        const orderFilter = { _id, ...(vendorScope ? { 'products.vendor': vendorScope.vendorId } : {}) }
        const orderData = await OrderModel.findOne(orderFilter)
        if (!orderData) return response(false, 404, 'Order not found.')

        const previous = orderData.status
        if (previous === status) {
            return response(true, 200, 'Order already in that status.', orderData)
        }

        orderData.status = status
        await orderData.save()

        // notify the customer at their current account email (the order's own
        // email field is a snapshot and may be stale / mistyped)
        let recipient = orderData.email
        if (orderData.user) {
            const u = await UserModel.findById(orderData.user).select('email').lean()
            if (u?.email) recipient = u.email
        }

        // await it — in serverless the function is frozen after the response
        // returns, so a fire-and-forget send never completes
        if (recipient) {
            try {
                const r = await sendMail(
                    `Order ${orderData.order_id} — ${String(status).replace('_', ' ')}`,
                    recipient,
                    orderStatusUpdate({
                        order_id: orderData.order_id,
                        name: orderData.name,
                        status,
                        orderDetailsUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/order-details/${orderData.order_id}`,
                    })
                )
                if (!r.success) console.log('status mail failed:', r.message)
            } catch (e) {
                console.log('status mail error:', e?.message)
            }
        }

        return response(true, 200, 'Order status updated successfully.', orderData)
    } catch (error) {
        return catchError(error)
    }
}
