import { jwtVerify, SignJWT } from "jose"
import { cookies } from "next/headers"

const SECRET = () => new TextEncoder().encode(process.env.SECRET_KEY)
const REFRESH_SECRET = () => new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')

export const isAuthenticated = async (role) => {
    try {
        const cookieStore = await cookies()

        const accessToken = cookieStore.get('access_token')?.value
        if (accessToken) {
            try {
                const { payload } = await jwtVerify(accessToken, SECRET())
                if (payload.role !== role) return { isAuth: false }
                return { isAuth: true, userId: payload._id }
            } catch (err) {
                if (err.code !== 'ERR_JWT_EXPIRED') return { isAuth: false }
                // fall through to refresh
            }
        }

        // Try refresh token
        const refreshToken = cookieStore.get('refresh_token')?.value
        if (!refreshToken) return { isAuth: false }

        const { payload } = await jwtVerify(refreshToken, REFRESH_SECRET())
        if (payload.role !== role) return { isAuth: false }

        // Issue new access token
        const newAccessToken = await new SignJWT({
            _id: payload._id,
            role: payload.role,
            name: payload.name,
            avatar: payload.avatar,
        })
            .setIssuedAt()
            .setExpirationTime('1h')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(SECRET())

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

        return { isAuth: true, userId: payload._id }

    } catch {
        return { isAuth: false }
    }
}
