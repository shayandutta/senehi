import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import VendorModel from "@/models/Vendor.model"
import UserModel from "@/models/User.model"
import { isAuthenticated } from "@/lib/authentication"
import bcrypt from "bcryptjs"
import { SignJWT } from "jose"
import { cookies } from "next/headers"

const SECRET = () => new TextEncoder().encode(process.env.SECRET_KEY)
const REFRESH_SECRET = () => new TextEncoder().encode(process.env.REFRESH_SECRET || process.env.SECRET_KEY + '_refresh')

// POST /api/vendor/register
// Creates user account with role=vendor + vendor profile, status=pending
export async function POST(request) {
    try {
        await connectDB()
        const { name, email, password, storeName, storeSlug, storeDescription, contactPhone, address } = await request.json()

        if (!name || !email || !password || !storeName || !storeSlug) {
            return response(false, 400, 'name, email, password, storeName, storeSlug required.')
        }

        const existingUser = await UserModel.findOne({ email: email.toLowerCase().trim(), deletedAt: null })
        if (existingUser) return response(false, 409, 'Email already registered.')

        const existingStore = await VendorModel.findOne({ storeSlug: storeSlug.toLowerCase().trim(), deletedAt: null })
        if (existingStore) return response(false, 409, 'Store slug already taken.')

        // Create user with vendor role
        const user = await UserModel.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password,
            role: 'vendor',
            isEmailVerified: false,
        })

        // Create vendor profile (pending approval)
        const vendor = await VendorModel.create({
            user: user._id,
            storeName: storeName.trim(),
            storeSlug: storeSlug.toLowerCase().trim(),
            storeDescription: storeDescription?.trim() || '',
            contactEmail: email.toLowerCase().trim(),
            contactPhone: contactPhone?.trim() || '',
            address: address?.trim() || '',
            status: 'pending',
        })

        // Link vendor profile to user
        await UserModel.findByIdAndUpdate(user._id, { vendorProfile: vendor._id })

        const isProd = process.env.NODE_ENV === 'production'

        const tokenPayload = { _id: user._id, role: 'vendor', name: user.name, avatar: user.avatar }

        const accessToken = await new SignJWT(tokenPayload)
            .setIssuedAt()
            .setExpirationTime('15m')
            .setProtectedHeader({ alg: 'HS256' })
            .sign(SECRET())

        const refreshToken = await new SignJWT(tokenPayload)
            .setIssuedAt()
            .setProtectedHeader({ alg: 'HS256' })
            .sign(REFRESH_SECRET())

        const cookieStore = await cookies()
        cookieStore.set({ name: 'access_token', value: accessToken, httpOnly: isProd, path: '/', secure: isProd, sameSite: 'lax', maxAge: 60 * 15 })
        cookieStore.set({ name: 'refresh_token', value: refreshToken, httpOnly: isProd, path: '/', secure: isProd, sameSite: 'lax' })

        return response(true, 201, 'Vendor registration submitted. Awaiting superadmin approval.', {
            vendor: { id: vendor._id, storeName: vendor.storeName, status: vendor.status }
        })
    } catch (error) {
        return catchError(error)
    }
}
