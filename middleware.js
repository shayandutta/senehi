import { NextResponse } from "next/server"
import { USER_DASHBOARD, WEBSITE_LOGIN } from "./routes/WebsiteRoute"
import { jwtVerify, SignJWT } from "jose"
import { ADMIN_DASHBOARD } from "./routes/AdminPanelRoute"

const SECRET = () => new TextEncoder().encode(process.env.SECRET_KEY)
const REFRESH_SECRET = () => new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')
const isProd = process.env.NODE_ENV === 'production'

async function tryRefresh(request) {
    const refreshToken = request.cookies.get('refresh_token')?.value
    if (!refreshToken) return null

    try {
        const { payload } = await jwtVerify(refreshToken, REFRESH_SECRET())
        const newAccessToken = await new SignJWT({
            _id: payload._id,
            role: payload.role,
            name: payload.name,
            avatar: payload.avatar,
        })
            .setIssuedAt()
            .setExpirationTime('15m')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(SECRET())

        return { payload, newAccessToken }
    } catch {
        return null
    }
}

export async function middleware(request) {
    const pathname = request.nextUrl.pathname
    const hasToken = request.cookies.has('access_token')

    if (!hasToken) {
        if (!pathname.startsWith('/auth')) {
            // Try refresh before redirecting to login
            const refreshed = await tryRefresh(request)
            if (refreshed) {
                const res = NextResponse.next()
                res.cookies.set({ name: 'access_token', value: refreshed.newAccessToken, httpOnly: isProd, path: '/', secure: isProd, sameSite: 'lax', maxAge: 60 * 15 })
                return res
            }
            return NextResponse.redirect(new URL(WEBSITE_LOGIN, request.nextUrl))
        }
        return NextResponse.next()
    }

    try {
        const access_token = request.cookies.get('access_token').value
        const { payload } = await jwtVerify(access_token, SECRET())
        const role = payload.role

        if (pathname.startsWith('/auth') && pathname !== '/auth/google-sync') {
            return NextResponse.redirect(new URL(role === 'admin' ? ADMIN_DASHBOARD : USER_DASHBOARD, request.nextUrl))
        }
        if (pathname.startsWith('/admin') && role !== 'admin') {
            return NextResponse.redirect(new URL(WEBSITE_LOGIN, request.nextUrl))
        }
        if (pathname.startsWith('/my-account') && role !== 'user') {
            return NextResponse.redirect(new URL(WEBSITE_LOGIN, request.nextUrl))
        }

        return NextResponse.next()

    } catch (error) {
        if (error.code === 'ERR_JWT_EXPIRED') {
            const refreshed = await tryRefresh(request)
            if (refreshed) {
                const role = refreshed.payload.role
                // Prevent logged-in users from auth routes
                if (pathname.startsWith('/auth') && pathname !== '/auth/google-sync') {
                    return NextResponse.redirect(new URL(role === 'admin' ? ADMIN_DASHBOARD : USER_DASHBOARD, request.nextUrl))
                }
                // Role guards
                if (pathname.startsWith('/admin') && role !== 'admin') {
                    return NextResponse.redirect(new URL(WEBSITE_LOGIN, request.nextUrl))
                }
                if (pathname.startsWith('/my-account') && role !== 'user') {
                    return NextResponse.redirect(new URL(WEBSITE_LOGIN, request.nextUrl))
                }
                const res = NextResponse.next()
                res.cookies.set({ name: 'access_token', value: refreshed.newAccessToken, httpOnly: isProd, path: '/', secure: isProd, sameSite: 'lax', maxAge: 60 * 15 })
                return res
            }
        }
        const res = NextResponse.redirect(new URL(WEBSITE_LOGIN, request.nextUrl))
        res.cookies.delete('access_token')
        res.cookies.delete('refresh_token')
        return res
    }
}

export const config = {
    matcher: ['/admin/:path*', '/auth/:path*']
}
