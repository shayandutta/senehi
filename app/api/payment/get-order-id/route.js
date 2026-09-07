import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { enrichOrderProducts } from "@/lib/enrichOrderProducts"
import OrderModel from "@/models/Order.model"
import Razorpay from "razorpay"
import { z } from "zod"

const productSchema = z.object({
    productId: z.string().length(24),
    variantId: z.string().length(24),
    name: z.string().min(1),
    qty: z.number().min(1),
    mrp: z.number().nonnegative(),
    sellingPrice: z.number().nonnegative(),
})

const schema = z.object({
    // shipping
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(6),
    state: z.string().min(1),
    city: z.string().min(1),
    pincode: z.string().min(1),
    country: z.string().optional(),
    landmark: z.string().optional(),
    ordernote: z.string().optional().default(''),
    userId: z.string().optional(),
    // money
    subtotal: z.number().nonnegative(),
    discount: z.number().nonnegative(),
    couponDiscountAmount: z.number().nonnegative(),
    totalAmount: z.number().positive(),
    products: z.array(productSchema).min(1),
})

export async function POST(request) {
    try {
        const parsed = schema.safeParse(await request.json())
        if (!parsed.success) return response(false, 400, 'Invalid or missing fields.', parsed.error)
        const d = parsed.data

        if (d.totalAmount < 1) return response(false, 400, 'Order amount must be at least ₹1.')
        if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return response(false, 500, 'Payments are not configured. Please contact support.')
        }

        await connectDB()

        // 1. create the razorpay order
        const razInstance = new Razorpay({
            key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        })

        let rzpOrder
        try {
            rzpOrder = await razInstance.orders.create({
                amount: Math.round(d.totalAmount * 100),
                currency: 'INR',
                notes: { app_user: d.userId || 'guest', email: d.email },
            })
        } catch (rzpErr) {
            if (rzpErr?.statusCode === 401) {
                return response(false, 500, 'Payment gateway authentication failed. Please contact support.')
            }
            return response(false, 502, rzpErr?.error?.description || 'Payment gateway could not create the order.')
        }

        // 2. persist a draft order keyed by the razorpay order id, so both the
        //    client callback and the webhook can confirm the same record
        const enriched = await enrichOrderProducts(d.products)

        await OrderModel.updateOne(
            { order_id: rzpOrder.id },
            {
                $setOnInsert: {
                    order_id: rzpOrder.id,
                    user: d.userId || null,
                    name: d.name, email: d.email, phone: d.phone,
                    country: d.country || 'India', state: d.state, city: d.city,
                    pincode: d.pincode, landmark: d.landmark || '-', ordernote: d.ordernote || '',
                    products: enriched,
                    subtotal: d.subtotal,
                    discount: d.discount,
                    couponDiscountAmount: d.couponDiscountAmount,
                    totalAmount: d.totalAmount,
                    payment_id: '',
                    status: 'awaiting_payment',
                    paymentStatus: 'pending',
                },
            },
            { upsert: true }
        )

        return response(true, 200, 'Order id generated.', rzpOrder.id)
    } catch (error) {
        return catchError(error)
    }
}
