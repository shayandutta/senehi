import { isAuthenticated } from "@/lib/authentication";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { getVendorScope } from "@/lib/getVendorScope";
import ProductModel from "@/models/Product.model";
import ReviewModel from "@/models/Review.model";

export async function GET() {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        let reviewFilter = { deletedAt: null }

        if (vendorScope) {
            const products = await ProductModel.find({ vendor: vendorScope.vendorId }).select('_id').lean()
            const productIds = products.map(p => p._id)
            reviewFilter.product = { $in: productIds }
        }

        const latestReview = await ReviewModel.find(reviewFilter)
            .sort({ createdAt: -1 })
            .limit(10)
            .populate({
                path: 'product',
                select: 'name media',
                populate: { path: 'media', select: 'secure_url' }
            })

        return response(true, 200, 'Latest review', latestReview)
    } catch (error) {
        return catchError(error)
    }
}
