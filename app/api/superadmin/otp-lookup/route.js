import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import OTPModel from "@/models/Otp.model";
import UserModel from "@/models/User.model";

export async function GET(request) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()

        const records = await OTPModel.find({ expiresAt: { $gt: new Date() } })
            .sort({ createdAt: -1 })
            .lean()

        const emails = [...new Set(records.map(r => r.email))]
        const users = await UserModel.find({ email: { $in: emails } }, 'email name role').lean()
        const userByEmail = Object.fromEntries(users.map(u => [u.email, u]))

        const otps = records.map(r => ({
            _id: r._id,
            email: r.email,
            otp: r.otp,
            name: userByEmail[r.email]?.name || null,
            role: userByEmail[r.email]?.role || null,
            createdAt: r.createdAt,
            expiresAt: r.expiresAt,
        }))

        return response(true, 200, 'OTP list fetched.', { otps })
    } catch (error) {
        return catchError(error)
    }
}
