import { connectDB } from "@/lib/databaseConnection"
import { sendMail } from "@/lib/sendMail"
import { orderConfirmation } from "@/email/orderConfirmation"
import OrderModel from "@/models/Order.model"
import UserModel from "@/models/User.model"

/**
 * Reconcile a draft order with the gateway's outcome. Idempotent — safe to
 * call from the client callback AND the webhook.
 *
 * @param {object} o
 * @param {string} o.order_id     gateway order id
 * @param {string} [o.payment_id] gateway payment id
 * @param {'paid'|'failed'|'refunded'} o.paymentStatus  what the gateway says
 * @returns {{ ok:boolean, already?:boolean, reason?:string, order?:object }}
 */
export async function confirmOrder({ order_id, payment_id, paymentStatus }) {
    await connectDB()

    const order = await OrderModel.findOne({ order_id })
    if (!order) return { ok: false, reason: 'not_found' }

    // refund can land on an already-fulfilled order
    if (paymentStatus === 'refunded') {
        if (order.paymentStatus !== 'refunded') {
            order.paymentStatus = 'refunded'
            await order.save()
        }
        return { ok: true, order }
    }

    const wasDraft = order.status === 'awaiting_payment' || order.status === 'unverified'
    const alreadyPaid = order.paymentStatus === 'paid'

    if (paymentStatus === 'paid') {
        if (alreadyPaid && !wasDraft) return { ok: true, already: true, order }

        if (payment_id) order.payment_id = payment_id
        order.paymentStatus = 'paid'
        if (wasDraft) order.status = 'pending'
        await order.save()

        // one confirmation email, only when we first mark it paid
        if (!alreadyPaid) await sendConfirmation(order)
        return { ok: true, order }
    }

    if (paymentStatus === 'failed') {
        if (!alreadyPaid) {
            order.paymentStatus = 'failed'
            if (wasDraft) order.status = 'unverified'
            await order.save()
        }
        return { ok: true, order }
    }

    return { ok: true, order }
}

async function sendConfirmation(order) {
    try {
        let recipient = order.email
        if (order.user) {
            const u = await UserModel.findById(order.user).select('email').lean()
            if (u?.email) recipient = u.email
        }
        if (!recipient) return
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
    } catch (e) {
        console.log('order confirmation mail failed:', e?.message)
    }
}
