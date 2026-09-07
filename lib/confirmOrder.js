import { connectDB } from "@/lib/databaseConnection"
import { sendMail } from "@/lib/sendMail"
import { orderConfirmation } from "@/email/orderConfirmation"
import OrderModel from "@/models/Order.model"
import UserModel from "@/models/User.model"

/**
 * Move a draft (awaiting_payment / unverified) order to its paid state.
 * Idempotent — safe to call from the client callback AND the webhook.
 *
 * @returns {{ ok:boolean, already?:boolean, reason?:string, order?:object }}
 */
export async function confirmOrder({ order_id, payment_id, verified }) {
    await connectDB()

    const order = await OrderModel.findOne({ order_id })
    if (!order) return { ok: false, reason: 'not_found' }

    const isDraft = order.status === 'awaiting_payment' || order.status === 'unverified'
    if (!isDraft) {
        // already confirmed by whichever path got here first
        return { ok: true, already: true, order }
    }

    if (payment_id) order.payment_id = payment_id
    order.status = verified ? 'pending' : 'unverified'
    await order.save()

    if (verified) {
        try {
            let recipient = order.email
            if (order.user) {
                const u = await UserModel.findById(order.user).select('email').lean()
                if (u?.email) recipient = u.email
            }
            if (recipient) {
                await sendMail(
                    `Order confirmed — ${order.order_id}`,
                    recipient,
                    orderConfirmation({
                        order_id: order.order_id,
                        payment_id: order.payment_id,
                        name: order.name,
                        phone: order.phone,
                        address: [order.ordernote, [order.city, order.state, order.pincode].filter(Boolean).join(', ')].filter(Boolean).join(' — '),
                        items: (order.products || []).map(p => ({ name: p.name, qty: p.qty, sellingPrice: p.sellingPrice })),
                        subtotal: order.subtotal,
                        discount: order.discount,
                        couponDiscountAmount: order.couponDiscountAmount,
                        totalAmount: order.totalAmount,
                        orderDetailsUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/order-details/${order.order_id}`,
                    })
                )
            }
        } catch (e) {
            console.log('order confirmation mail failed:', e?.message)
        }
    }

    return { ok: true, order }
}
