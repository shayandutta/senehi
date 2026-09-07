import { catchError, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import Razorpay from "razorpay";

export async function POST(request) {
    try {
        const payload = await request.json()
        const validate = zSchema.pick({ amount: true }).safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }

        const rupees = Number(validate.data.amount)
        if (!Number.isFinite(rupees) || rupees < 1) {
            return response(false, 400, 'Order amount must be at least ₹1.')
        }

        if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return response(false, 500, 'Payments are not configured. Please contact support.')
        }

        const razInstance = new Razorpay({
            key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        })

        let orderDetail
        try {
            orderDetail = await razInstance.orders.create({
                amount: Math.round(rupees * 100), // integer paise
                currency: 'INR',
            })
        } catch (rzpErr) {
            const desc = rzpErr?.error?.description || rzpErr?.message
            if (rzpErr?.statusCode === 401) {
                return response(false, 500, 'Payment gateway authentication failed. Please contact support.')
            }
            return response(false, 502, desc || 'Payment gateway could not create the order.')
        }

        return response(true, 200, 'Order id generated.', orderDetail.id)
    } catch (error) {
        return catchError(error)
    }
}
