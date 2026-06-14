import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/databaseConnection'
import OrderModel from '@/models/Order.model'
import { sendMail } from '@/lib/sendMail'
import { orderNotification } from '@/email/orderNotification'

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
            })
        }

        if (paymentSuccess) {
            try {
                const mailData = {
                    order_id: data.txnid,
                    orderDetailsUrl: `${base}/order-details/${mongoOrderId}`,
                }
                const order = await OrderModel.findById(mongoOrderId)
                if (order) {
                    await sendMail('Order placed successfully.', order.email, orderNotification(mailData))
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
