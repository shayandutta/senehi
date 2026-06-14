import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/databaseConnection'
import OrderModel from '@/models/Order.model'

export async function POST(request) {
    const base = process.env.NEXT_PUBLIC_BASE_URL

    try {
        await connectDB()

        const formData = await request.formData()
        const data = Object.fromEntries(formData.entries())

        const mongoOrderId = data.udf1
        if (mongoOrderId) {
            await OrderModel.findByIdAndUpdate(mongoOrderId, {
                status: 'unverified',
                payment_id: data.mihpayid || data.txnid || 'failed',
            })
        }

        const reason = data.error_Message || data.field9 || 'Payment failed or cancelled'
        return NextResponse.redirect(
            `${base}/payment-failure?txnid=${data.txnid || ''}&reason=${encodeURIComponent(reason)}`,
            303
        )
    } catch (error) {
        console.error('payu-failure error:', error)
        return NextResponse.redirect(`${base}/payment-failure`, 303)
    }
}
