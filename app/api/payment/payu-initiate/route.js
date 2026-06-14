import crypto from 'crypto'
import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import OrderModel from '@/models/Order.model'
import { z } from 'zod'
import { zSchema } from '@/lib/zodSchema'
import { jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const productSchema = z.object({
    productId: z.string().length(24),
    variantId: z.string().length(24),
    name: z.string().min(1),
    qty: z.number().min(1),
    mrp: z.number().nonnegative(),
    sellingPrice: z.number().nonnegative(),
})

const initiateSchema = zSchema.pick({
    name: true, email: true, phone: true, country: true,
    state: true, city: true, pincode: true, landmark: true, ordernote: true
}).extend({
    userId: z.string().optional(),
    subtotal: z.number().nonnegative(),
    discount: z.number().nonnegative(),
    couponDiscountAmount: z.number().nonnegative(),
    totalAmount: z.number().positive(),
    products: z.array(productSchema),
})

function buildRequestHash(params, salt) {
    // sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
    // = 17 elements, 16 pipes. After udf5: 5 empties before salt (||||||SALT = 6 pipes)
    const str = [
        params.key, params.txnid, params.amount, params.productinfo,
        params.firstname, params.email,
        params.udf1 || '', // udf1
        '', '', '', '',    // udf2, udf3, udf4, udf5
        '', '', '', '', '', // 5 empties after udf5
        salt
    ].join('|')
    return crypto.createHash('sha512').update(str).digest('hex')
}

export async function POST(request) {
    try {
        const cookieStore = await cookies()
        const token = cookieStore.get('access_token')
        if (!token) return response(false, 401, 'Please login to place an order.')
        try {
            await jwtVerify(token.value, new TextEncoder().encode(process.env.SECRET_KEY))
        } catch {
            return response(false, 401, 'Session expired. Please login again.')
        }

        await connectDB()
        const payload = await request.json()

        const validate = initiateSchema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }

        const data = validate.data

        // Create order in DB before redirect so we have all data on success callback
        const txnid = crypto.randomBytes(10).toString('hex')
        const amount = Number(data.totalAmount).toFixed(2)
        const firstname = data.name.split(' ')[0]

        const newOrder = await OrderModel.create({
            user: data.userId || undefined,
            name: data.name,
            email: data.email,
            phone: data.phone,
            country: data.country,
            state: data.state,
            city: data.city,
            pincode: data.pincode,
            landmark: data.landmark,
            ordernote: data.ordernote || '',
            products: data.products,
            subtotal: data.subtotal,
            discount: data.discount,
            couponDiscountAmount: data.couponDiscountAmount,
            totalAmount: data.totalAmount,
            payment_id: 'pending',
            order_id: txnid,
            status: 'awaiting_payment',
        })

        const key = process.env.PAYU_MERCHANT_KEY
        const hashParams = {
            key,
            txnid,
            amount,
            productinfo: 'Saree Elegance Order',
            firstname,
            email: data.email,
            udf1: newOrder._id.toString(), // MongoDB order _id for lookup on callback
        }

        const hash = buildRequestHash(hashParams, process.env.PAYU_MERCHANT_SALT)

        return response(true, 200, 'PayU params ready.', {
            action: `${process.env.PAYU_BASE_URL}/_payment`,
            key,
            txnid,
            amount,
            productinfo: 'Saree Elegance Order',
            firstname,
            email: data.email,
            phone: data.phone,
            surl: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payment/payu-success`,
            furl: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payment/payu-failure`,
            udf1: newOrder._id.toString(),
            hash,
        })

    } catch (error) {
        return catchError(error)
    }
}
