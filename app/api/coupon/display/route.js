import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import CouponModel from "@/models/Coupon.model"

// public: the single coupon the superadmin flagged for the product page.
// returns null when none is set or it has expired.
export async function GET() {
    try {
        await connectDB()
        const coupon = await CouponModel.findOne({ isDisplayed: true, deletedAt: null })
            .select('code discountPercentage minShoppingAmount validity')
            .lean()

        if (!coupon || new Date() > new Date(coupon.validity)) {
            return response(true, 200, 'No displayed coupon.', null)
        }

        return response(true, 200, 'Displayed coupon.', {
            code: coupon.code,
            discountPercentage: coupon.discountPercentage,
            minShoppingAmount: coupon.minShoppingAmount,
        })
    } catch (error) {
        return catchError(error)
    }
}
