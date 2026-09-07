import { catchError, response } from "@/lib/helperFunction"
import { confirmOrder } from "@/lib/confirmOrder"
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils"
import { z } from "zod"

// Called from the Razorpay checkout success callback. The order was already
// created as a draft by /api/payment/get-order-id — this just verifies the
// signature and confirms it (the webhook is the backup path).
const schema = z.object({
    razorpay_payment_id: z.string().min(3),
    razorpay_order_id: z.string().min(3),
    razorpay_signature: z.string().min(3),
})

export async function POST(request) {
    try {
        const parsed = schema.safeParse(await request.json())
        if (!parsed.success) return response(false, 400, 'Invalid or missing fields.', parsed.error)
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = parsed.data

        const verified = !!validatePaymentVerification(
            { order_id: razorpay_order_id, payment_id: razorpay_payment_id },
            razorpay_signature,
            process.env.RAZORPAY_KEY_SECRET
        )

        const result = await confirmOrder({
            order_id: razorpay_order_id,
            payment_id: razorpay_payment_id,
            paymentStatus: verified ? 'paid' : 'failed',
        })

        if (!result.ok) {
            return response(false, 404, 'Order not found. Please contact support with your payment id.')
        }

        return response(true, 200, 'Order placed successfully.')
    } catch (error) {
        return catchError(error)
    }
}
