import { NextResponse } from "next/server"
import { USER_DASHBOARD, WEBSITE_LOGIN } from "./routes/WebsiteRoute"
import { jwtVerify, SignJWT } from "jose"
import { ADMIN_DASHBOARD } from "./routes/AdminPanelRoute"
import { VENDOR_DASHBOARD } from "./routes/VendorPanelRoute"
import { SUPERADMIN_DASHBOARD } from "./routes/SuperAdminRoute"

const SECRET = () => new TextEncoder().encode(process.env.SECRET_KEY)
const REFRESH_SECRET = () => new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')
const isProd = process.env.NODE_ENV === 'production'

function getDashboardByRole(role) {
    if (role === 'superadmin') return SUPERADMIN_DASHBOARD
    if (role === 'vendor') return VENDOR_DASHBOARD
    if (role === 'admin') return ADMIN_DASHBOARD
    return USER_DASHBOARD
}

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

function applyRoleGuards(pathname, role) {
    // superadmin zone
    if (pathname.startsWith('/superadmin') && role !== 'superadmin') return WEBSITE_LOGIN
    // vendor zone (current admin routes repurposed for vendors)
    if (pathname.startsWith('/admin') && !['admin', 'vendor'].includes(role)) return WEBSITE_LOGIN
    // customer zone
    if (pathname.startsWith('/my-account') && role !== 'user') return WEBSITE_LOGIN
    return null
}

export async function middleware(request) {
    const pathname = request.nextUrl.pathname
    const hasToken = request.cookies.has('access_token')

    if (!hasToken) {
        if (!pathname.startsWith('/auth')) {
            const refreshed = await tryRefresh(request)
            if (refreshed) {
                const redirect = applyRoleGuards(pathname, refreshed.payload.role)
                if (redirect) return NextResponse.redirect(new URL(redirect, request.nextUrl))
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

        // Logged-in users redirected away from auth pages
        if (pathname.startsWith('/auth') && pathname !== '/auth/google-sync') {
            return NextResponse.redirect(new URL(getDashboardByRole(role), request.nextUrl))
        }

        const redirect = applyRoleGuards(pathname, role)
        if (redirect) return NextResponse.redirect(new URL(redirect, request.nextUrl))

        return NextResponse.next()

    } catch (error) {
        if (error.code === 'ERR_JWT_EXPIRED') {
            const refreshed = await tryRefresh(request)
            if (refreshed) {
                const role = refreshed.payload.role
                if (pathname.startsWith('/auth') && pathname !== '/auth/google-sync') {
                    return NextResponse.redirect(new URL(getDashboardByRole(role), request.nextUrl))
                }
                const redirect = applyRoleGuards(pathname, role)
                if (redirect) return NextResponse.redirect(new URL(redirect, request.nextUrl))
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
    matcher: ['/admin/:path*', '/superadmin/:path*', '/auth/:path*', '/my-account/:path*']
}
