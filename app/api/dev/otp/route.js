import { connectDB } from "@/lib/databaseConnection"
import OTPModel from "@/models/Otp.model"
import UserModel from "@/models/User.model"
import { NextResponse } from "next/server"

export async function GET(request) {
    if (process.env.NODE_ENV !== 'development') {
        return NextResponse.json({ error: 'Dev only' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    await connectDB()

    if (email) {
        // single lookup — verify role is admin or superadmin
        const user = await UserModel.findOne({ email, deletedAt: null })
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
        if (!['admin', 'superadmin'].includes(user.role)) {
            return NextResponse.json({ error: 'Only admin/superadmin OTPs accessible here' }, { status: 403 })
        }
        const record = await OTPModel.findOne({ email }).sort({ createdAt: -1 })
        if (!record) return NextResponse.json({ error: 'No OTP found — trigger login first' }, { status: 404 })
        return NextResponse.json({ otp: record.otp, email: record.email, role: user.role, createdAt: record.createdAt })
    }

    // no email → return latest OTP for every admin/superadmin that has one pending
    const privilegedUsers = await UserModel.find({ role: { $in: ['admin', 'superadmin'] }, deletedAt: null }, 'email role name')
    const emails = privilegedUsers.map(u => u.email)
    const records = await OTPModel.find({ email: { $in: emails } }).sort({ createdAt: -1 })

    // dedupe — keep latest per email
    const seen = new Set()
    const result = []
    for (const r of records) {
        if (seen.has(r.email)) continue
        seen.add(r.email)
        const user = privilegedUsers.find(u => u.email === r.email)
        result.push({ otp: r.otp, email: r.email, name: user?.name, role: user?.role, createdAt: r.createdAt })
    }

    return NextResponse.json({ count: result.length, otps: result })
}
