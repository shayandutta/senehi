import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { isValidObjectId } from "mongoose"
import CouponModel from "@/models/Coupon.model"

// superadmin: mark exactly one coupon (or none) as the one shown on product pages
export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { _id, value } = await request.json()

        if (!isValidObjectId(_id)) return response(false, 400, 'Invalid coupon id.')

        const coupon = await CouponModel.findOne({ _id, deletedAt: null })
        if (!coupon) return response(false, 404, 'Coupon not found.')

        const next = value !== false && !coupon.isDisplayed

        // only one displayed coupon at a time
        await CouponModel.updateMany({ isDisplayed: true }, { $set: { isDisplayed: false } })
        if (next) {
            coupon.isDisplayed = true
            await coupon.save()
        }

        return response(true, 200, next ? 'Coupon set as displayed.' : 'Coupon display turned off.')
    } catch (error) {
        return catchError(error)
    }
}
