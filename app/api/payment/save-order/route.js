import { orderConfirmation } from "@/email/orderConfirmation";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { sendMail } from "@/lib/sendMail";
import { zSchema } from "@/lib/zodSchema";
import OrderModel from "@/models/Order.model";
import ProductModel from "@/models/Product.model";
import VendorModel from "@/models/Vendor.model";
import UserModel from "@/models/User.model";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";
import { z } from "zod";

export async function POST(request) {
    try {
        await connectDB()
        const payload = await request.json()

        const productSchema = z.object({
            productId: z.string().length(24, 'Invalid product id format'),
            variantId: z.string().length(24, 'Invalid variant id format'),
            name: z.string().min(1),
            qty: z.number().min(1),
            mrp: z.number().nonnegative(),
            sellingPrice: z.number().nonnegative()
        })

        const orderSchema = z.object({
            name: z.string().min(1, 'Name is required.'),
            email: z.string().email('Invalid email.'),
            phone: z.string().min(6, 'Phone is required.'),
            state: z.string().min(1, 'State is required.'),
            city: z.string().min(1, 'City is required.'),
            pincode: z.string().min(1, 'Pincode is required.'),
            ordernote: z.string().optional().default(''),
            country: z.string().optional(),
            landmark: z.string().optional(),
            userId: z.string().optional(),
            razorpay_payment_id: z.string().min(3, 'Payment id is required.'),
            razorpay_order_id: z.string().min(3, 'Order id is required.'),
            razorpay_signature: z.string().min(3, 'Signature is required.'),
            subtotal: z.number().nonnegative(),
            discount: z.number().nonnegative(),
            couponDiscountAmount: z.number().nonnegative(),
            totalAmount: z.number().nonnegative(),
            products: z.array(productSchema)
        })


        const validate = orderSchema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', { error: validate.error })
        }

        const validatedData = validate.data

        // payment verification 
        const verification = validatePaymentVerification({
            order_id: validatedData.razorpay_order_id,
            payment_id: validatedData.razorpay_payment_id
        }, validatedData.razorpay_signature, process.env.RAZORPAY_KEY_SECRET)

        let paymentVerification = false
        if (verification) {
            paymentVerification = true
        }

        // Enrich products with vendor + commission data
        const productIds = validatedData.products.map(p => p.productId)
        const productDocs = await ProductModel.find({ _id: { $in: productIds } }).select('vendor').lean()
        const productVendorMap = {}
        productDocs.forEach(p => { productVendorMap[p._id.toString()] = p.vendor })

        const vendorIds = [...new Set(productDocs.map(p => p.vendor?.toString()).filter(Boolean))]
        const vendorDocs = await VendorModel.find({ _id: { $in: vendorIds } }).select('commissionRate').lean()
        const vendorCommissionMap = {}
        vendorDocs.forEach(v => { vendorCommissionMap[v._id.toString()] = v.commissionRate ?? 10 })

        const enrichedProducts = validatedData.products.map(item => {
            const vendorId = productVendorMap[item.productId?.toString()]
            const commissionRate = vendorId ? (vendorCommissionMap[vendorId.toString()] ?? 10) : 0
            const lineTotal = item.sellingPrice * item.qty
            const platformCommission = parseFloat(((lineTotal * commissionRate) / 100).toFixed(2))
            const vendorEarning = parseFloat((lineTotal - platformCommission).toFixed(2))
            return { ...item, vendor: vendorId || null, platformCommission, vendorEarning }
        })

        const newOrder = await OrderModel.create({
            user: validatedData.userId,
            name: validatedData.name,
            email: validatedData.email,
            phone: validatedData.phone,
            country: validatedData.country || 'India',
            state: validatedData.state,
            city: validatedData.city,
            pincode: validatedData.pincode,
            landmark: validatedData.landmark || '-',
            ordernote: validatedData.ordernote,
            products: enrichedProducts,
            discount: validatedData.discount,
            couponDiscountAmount: validatedData.couponDiscountAmount,
            totalAmount: validatedData.totalAmount,
            subtotal: validatedData.subtotal,
            payment_id: validatedData.razorpay_payment_id,
            order_id: validatedData.razorpay_order_id,
            status: paymentVerification ? 'pending' : 'unverified'
        })

        // order confirmation + invoice email (best-effort, never blocks the order)
        try {
            const addressLine = [
                validatedData.ordernote,
                [validatedData.city, validatedData.state, validatedData.pincode].filter(Boolean).join(', '),
            ].filter(Boolean).join(' — ')

            const recipient = validatedData.userId
                ? (await UserModel.findById(validatedData.userId).select('email').lean())?.email || validatedData.email
                : validatedData.email

            await sendMail(
                `Order confirmed — ${validatedData.razorpay_order_id}`,
                recipient,
                orderConfirmation({
                    order_id: validatedData.razorpay_order_id,
                    payment_id: validatedData.razorpay_payment_id,
                    name: validatedData.name,
                    phone: validatedData.phone,
                    address: addressLine,
                    items: validatedData.products.map(p => ({ name: p.name, qty: p.qty, sellingPrice: p.sellingPrice })),
                    subtotal: validatedData.subtotal,
                    discount: validatedData.discount,
                    couponDiscountAmount: validatedData.couponDiscountAmount,
                    totalAmount: validatedData.totalAmount,
                    orderDetailsUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/order-details/${validatedData.razorpay_order_id}`,
                })
            )
        } catch (error) {
            console.log('order confirmation mail failed:', error?.message)
        }

        return response(true, 200, 'Order placed successfully.')

    } catch (error) {
        return catchError(error)
    }

}