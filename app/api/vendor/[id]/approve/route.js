import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import VendorModel from "@/models/Vendor.model"

// PATCH /api/vendor/[id]/approve
// Body: { action: 'approve' | 'reject' | 'suspend', reason?: string }
export async function PATCH(request, { params }) {
    try {
        const auth = await isAuthenticated('superadmin')
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { id } = await params
        const { action, reason } = await request.json()

        if (!['approve', 'reject', 'suspend', 'unsuspend'].includes(action)) {
            return response(false, 400, 'action must be approve | reject | suspend | unsuspend.')
        }

        const vendor = await VendorModel.findOne({ _id: id, deletedAt: null })
        if (!vendor) return response(false, 404, 'Vendor not found.')

        const statusMap = {
            approve: 'approved',
            reject: 'rejected',
            suspend: 'suspended',
            unsuspend: 'approved',
        }

        vendor.status = statusMap[action]
        if (action === 'reject' && reason) vendor.rejectionReason = reason
        if (action === 'approve') vendor.rejectionReason = undefined

        await vendor.save()

        return response(true, 200, `Vendor ${action}d successfully.`, { status: vendor.status })
    } catch (error) {
        return catchError(error)
    }
}
