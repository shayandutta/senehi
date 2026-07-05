import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import VendorModel from "@/models/Vendor.model"

// GET /api/vendor/pending-count — superadmin badge count
export async function GET() {
    try {
        const auth = await isAuthenticated('superadmin')
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const count = await VendorModel.countDocuments({ status: 'pending', deletedAt: null })

        return response(true, 200, 'Pending vendor count fetched.', { count })
    } catch (error) {
        return catchError(error)
    }
}
