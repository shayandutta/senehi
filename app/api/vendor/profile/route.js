import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import VendorModel from "@/models/Vendor.model"
import UserModel from "@/models/User.model" // registers User schema for .populate

// GET /api/vendor/profile — vendor sees their own profile
export async function GET() {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendor = await VendorModel.findOne({ user: auth.userId, deletedAt: null })
            .populate('user', 'name email avatar phone isEmailVerified')
            .lean()

        if (!vendor) return response(false, 404, 'Vendor profile not found.')

        return response(true, 200, 'Vendor profile fetched.', { vendor })
    } catch (error) {
        return catchError(error)
    }
}

// PATCH /api/vendor/profile — vendor updates their own store info
export async function PATCH(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const payload = await request.json()
        const allowed = ['storeName', 'storeDescription', 'contactPhone', 'address', 'logo', 'banner', 'bankDetails', 'contactEmail']

        const update = {}
        for (const key of allowed) {
            if (payload[key] !== undefined) update[key] = payload[key]
        }

        // Vendors cannot self-approve or change commissionRate
        delete update.status
        delete update.commissionRate

        const vendor = await VendorModel.findOneAndUpdate(
            { user: auth.userId, deletedAt: null },
            { $set: update },
            { new: true }
        )

        if (!vendor) return response(false, 404, 'Vendor profile not found.')

        return response(true, 200, 'Vendor profile updated.', { vendor })
    } catch (error) {
        return catchError(error)
    }
}
