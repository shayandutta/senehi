import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/databaseConnection'
import OrderModel from '@/models/Order.model'
import UserModel from '@/models/User.model'
import { sendMail } from '@/lib/sendMail'
import { orderConfirmation } from '@/email/orderConfirmation'

function verifyResponseHash(data, salt) {
    // Reverse of request hash (17 elements, 16 pipes):
    // sha512(salt|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
    const str = [
        salt, data.status,
        '', '', '', '', '',    // 5 empty (reverse of the 5 empties after udf5)
        data.udf5 || '', data.udf4 || '', data.udf3 || '', data.udf2 || '', data.udf1 || '',
        data.email, data.firstname, data.productinfo,
        data.amount, data.txnid, data.key
    ].join('|')
    return crypto.createHash('sha512').update(str).digest('hex')
}

export async function POST(request) {
    const base = process.env.NEXT_PUBLIC_BASE_URL

    try {
        await connectDB()

        const formData = await request.formData()
        const data = Object.fromEntries(formData.entries())

        const expectedHash = verifyResponseHash(data, process.env.PAYU_MERCHANT_SALT)
        const hashValid = expectedHash === data.hash
        const paymentSuccess = hashValid && data.status === 'success'

        const mongoOrderId = data.udf1

        if (mongoOrderId) {
            await OrderModel.findByIdAndUpdate(mongoOrderId, {
                payment_id: data.mihpayid || data.payuMoneyId || data.txnid,
                status: paymentSuccess ? 'pending' : 'unverified',
                paymentStatus: paymentSuccess ? 'paid' : 'failed',
            })
        }

        if (paymentSuccess) {
            try {
                const order = await OrderModel.findById(mongoOrderId).lean()
                if (order) {
                    const recipient = order.user
                        ? (await UserModel.findById(order.user).select('email').lean())?.email || order.email
                        : order.email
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
                            orderDetailsUrl: `${base}/order-details/${order.order_id}`,
                        })
                    )
                }
            } catch (_) {}

            return NextResponse.redirect(`${base}/payment-success?order_id=${mongoOrderId}&txnid=${data.txnid}`, 303)
        }

        return NextResponse.redirect(`${base}/payment-failure?txnid=${data.txnid}&reason=${encodeURIComponent(data.error_Message || 'Payment failed')}`, 303)

    } catch (error) {
        console.error('payu-success error:', error)
        return NextResponse.redirect(`${base}/payment-failure`, 303)
    }
}
