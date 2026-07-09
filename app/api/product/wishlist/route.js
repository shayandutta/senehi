import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isValidObjectId } from "mongoose";
import ProductModel from "@/models/Product.model";
import MediaModel from "@/models/Media.model";

export async function POST(request) {
    try {
        await connectDB()

        const payload = await request.json()
        const ids = Array.isArray(payload?.ids) ? payload.ids : []

        const validIds = [...new Set(ids)]
            .filter(id => isValidObjectId(id))
            .slice(0, 100)

        if (validIds.length === 0) {
            return response(true, 200, 'Wishlist products found.', [])
        }

        const products = await ProductModel.find({ deletedAt: null, _id: { $in: validIds } })
            .populate('media', 'secure_url alt')
            .select('name slug mrp sellingPrice discountPercentage media')
            .lean()

        // preserve the order the ids were saved in
        const order = new Map(validIds.map((id, i) => [String(id), i]))
        products.sort((a, b) => order.get(String(a._id)) - order.get(String(b._id)))

        return response(true, 200, 'Wishlist products found.', products)

    } catch (error) {
        return catchError(error)
    }
}
