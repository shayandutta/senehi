import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import UserModel from "@/models/User.model";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export async function POST() {
    try {
        await connectDB()
        const cookieStore = await cookies()
        const refreshToken = cookieStore.get('refresh_token')?.value

        if (!refreshToken) return response(false, 401, 'No refresh token.')

        const refreshSecret = new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')
        const { payload } = await jwtVerify(refreshToken, refreshSecret)

        const user = await UserModel.findOne({ _id: payload._id, deletedAt: null }).lean()
        if (!user) return response(false, 401, 'User not found.')

        const loggedInUserData = {
            _id: user._id.toString(),
            role: user.role,
            name: user.name,
            avatar: user.avatar,
        }

        const secret = new TextEncoder().encode(process.env.SECRET_KEY)
        const newAccessToken = await new SignJWT(loggedInUserData)
            .setIssuedAt()
            .setExpirationTime('1h')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(secret)

        const isProd = process.env.NODE_ENV === 'production'
        cookieStore.set({
            name: 'access_token',
            value: newAccessToken,
            httpOnly: isProd,
            path: '/',
            secure: isProd,
            sameSite: 'lax',
            maxAge: 60 * 60,
        })

        return response(true, 200, 'Token refreshed.', loggedInUserData)
    } catch (error) {
        return catchError(error)
    }
}
