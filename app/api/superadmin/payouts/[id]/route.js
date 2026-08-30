import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import PayoutModel from "@/models/Payout.model";

export async function PATCH(request, { params }) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()

        const { id } = await params
        const { action, adminNote, transactionId } = await request.json()

        const statusMap = { approve: 'approved', reject: 'rejected', processing: 'processing', paid: 'paid' }
        if (!statusMap[action]) return response(false, 400, 'Invalid action.')

        const payout = await PayoutModel.findOne({ _id: id, deletedAt: null })
        if (!payout) return response(false, 404, 'Payout request not found.')

        // enforce the payout lifecycle
        const allowed = {
            pending: ['approve', 'reject'],
            approved: ['processing', 'reject'],
            processing: ['paid'],
            paid: [],
            rejected: [],
        }
        if (!(allowed[payout.status] || []).includes(action)) {
            return response(false, 400, `Cannot ${action} a payout that is ${payout.status}.`)
        }

        payout.status = statusMap[action]
        if (adminNote) payout.adminNote = adminNote
        if (transactionId) payout.transactionId = transactionId
        if (['approved', 'rejected', 'paid'].includes(payout.status)) payout.processedAt = new Date()

        await payout.save()

        return response(true, 200, `Payout ${action}ed.`, payout)
    } catch (error) {
        return catchError(error)
    }
}
