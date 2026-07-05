import { auth } from "@/auth"
import { connectDB } from "@/lib/databaseConnection"
import { catchError } from "@/lib/helperFunction"
import UserModel from "@/models/User.model"
import { SignJWT } from "jose"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

const SECRET = () => new TextEncoder().encode(process.env.SECRET_KEY)
const REFRESH_SECRET = () => new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')

export async function GET(request) {
    try {
        const session = await auth()

        if (!session?.user?.email) {
            return NextResponse.redirect(new URL('/auth/login', request.url))
        }

        await connectDB()

        let user = await UserModel.findOne({ email: session.user.email, deletedAt: null })

        if (!user) {
            user = new UserModel({
                name: session.user.name,
                email: session.user.email,
                isEmailVerified: true,
                authProvider: 'google',
                avatar: {
                    url: session.user.image || '',
                    public_id: '',
                },
            })
            await user.save()
        }

        // Block admin/vendor/superadmin from Google sign-in — they use password login only
        if (user.role !== 'user') {
            return NextResponse.redirect(new URL('/auth/login?error=AdminGoogleBlocked', request.url))
        }

        const loggedInUserData = {
            _id: user._id.toString(),
            role: user.role,
            name: user.name,
            avatar: user.avatar,
        }

        const isProd = process.env.NODE_ENV === 'production'

        const accessToken = await new SignJWT(loggedInUserData)
            .setIssuedAt()
            .setExpirationTime('1h')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(SECRET())

        const refreshToken = await new SignJWT({ _id: loggedInUserData._id, role: loggedInUserData.role })
            .setIssuedAt()
            .setExpirationTime('7d')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(REFRESH_SECRET())

        const cookieStore = await cookies()

        cookieStore.set({
            name: 'access_token',
            value: accessToken,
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

        const encoded = Buffer.from(JSON.stringify(loggedInUserData)).toString('base64')
        const syncUrl = new URL('/auth/google-sync', request.url)
        syncUrl.searchParams.set('user', encoded)

        return NextResponse.redirect(syncUrl)

    } catch (error) {
        return catchError(error)
    }
}
