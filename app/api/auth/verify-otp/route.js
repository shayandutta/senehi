import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import OTPModel from "@/models/Otp.model";
import UserModel from "@/models/User.model";
import { SignJWT } from "jose";
import { cookies } from "next/headers";

export async function POST(request) {
    try {
        await connectDB()
        const payload = await request.json()
        const validationSchema = zSchema.pick({
            otp: true, email: true
        })

        const validatedData = validationSchema.safeParse(payload)
        if (!validatedData.success) {
            return response(false, 401, 'Invalid or missing input field.', validatedData.error)
        }

        const { email, otp } = validatedData.data

        const [getOtpData, getUser] = await Promise.all([
            OTPModel.findOne({ email, otp }),
            UserModel.findOne({ deletedAt: null, email }),
        ])

        if (!getOtpData) {
            return response(false, 404, 'Invalid or expired otp.')
        }
        if (!getUser) {
            return response(false, 404, 'User not found.')
        }

        // otp verified — this doubles as email verification for a freshly registered account,
        // and the otp row is single-use. Neither needs to block the response.
        const cleanup = Promise.all([
            getUser.isEmailVerified ? null : UserModel.updateOne({ _id: getUser._id }, { $set: { isEmailVerified: true } }),
            OTPModel.deleteOne({ _id: getOtpData._id }),
        ]).catch(() => {})

        const loggedInUserData = {
            _id: getUser._id.toString(),
            role: getUser.role,
            name: getUser.name,
            avatar: getUser.avatar,
        }


        const secret = new TextEncoder().encode(process.env.SECRET_KEY)
        const refreshSecret = new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')

        const token = await new SignJWT(loggedInUserData)
            .setIssuedAt()
            .setExpirationTime('1h')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(secret)

        const refreshToken = await new SignJWT({ _id: loggedInUserData._id, role: loggedInUserData.role })
            .setIssuedAt()
            .setExpirationTime('7d')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(refreshSecret)

        const cookieStore = await cookies()
        const isProd = process.env.NODE_ENV === 'production'

        cookieStore.set({
            name: 'access_token',
            value: token,
            httpOnly: isProd,
            path: '/',
            secure: isProd,
            sameSite: 'lax',
            maxAge: 60 * 60,
        })

        cookieStore.set({
            name: 'refresh_token',
            value: refreshToken,
            httpOnly: isProd,
            path: '/',
            secure: isProd,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7,
        })

        await cleanup

        return response(true, 200, 'Login successfull.', loggedInUserData)

    } catch (error) {
        return catchError(error)
    }
}