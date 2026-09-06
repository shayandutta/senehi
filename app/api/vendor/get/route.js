import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import VendorModel from "@/models/Vendor.model"
import UserModel from "@/models/User.model" // registers the User schema for .populate('user')

// GET /api/vendor/get?status=pending&page=1&limit=20
// Superadmin: list all vendors with filters
export async function GET(request) {
    try {
        const auth = await isAuthenticated('superadmin')
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status') // pending|approved|rejected|suspended|all
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '20')
        const skip = (page - 1) * limit

        const filter = { deletedAt: null }
        if (status && status !== 'all') filter.status = status

        const [vendors, total] = await Promise.all([
            VendorModel.find(filter)
                .populate('user', 'name email avatar createdAt isEmailVerified')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            VendorModel.countDocuments(filter)
        ])

        return response(true, 200, 'Vendors fetched.', {
            vendors,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) }
        })
    } catch (error) {
        return catchError(error)
    }
}
