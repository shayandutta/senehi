import { connectDB } from "@/lib/databaseConnection"
import ProductModel from "@/models/Product.model"
import MediaModel from "@/models/Media.model"
import ProductVariantModel from "@/models/ProductVariant.model"
import ReviewModel from "@/models/Review.model"
import VendorModel from "@/models/Vendor.model"

// Shared by the API route and the product page (page calls it directly to
// skip a server-to-server HTTP round trip).
export async function getProductDetails(slug, { color, size } = {}) {
    await connectDB()
    // keep model imports referenced so their schemas register on cold start
    void MediaModel; void VendorModel

    if (!slug) return null

    const product = await ProductModel.findOne({ deletedAt: null, slug })
        .populate('media', 'secure_url')
        .populate('vendor', 'storeName storeSlug logo status')
        .lean()

    if (!product) return null

    const variantFilter = { product: product._id }
    if (size) variantFilter.size = size
    if (color) variantFilter.color = color

    const [variant, colors, sizeRows, reviewCount] = await Promise.all([
        ProductVariantModel.findOne(variantFilter).populate('media', 'secure_url').lean(),
        ProductVariantModel.distinct('color', { product: product._id, color: { $nin: [null, ''] } }),
        ProductVariantModel.aggregate([
            { $match: { product: product._id, size: { $nin: [null, ''] } } },
            { $sort: { _id: 1 } },
            { $group: { _id: '$size', first: { $first: '$_id' } } },
            { $sort: { first: 1 } },
            { $project: { _id: 0, size: '$_id' } },
        ]),
        ReviewModel.countDocuments({ product: product._id, deletedAt: null }),
    ])

    if (!variant) return null

    return {
        product,
        variant,
        colors,
        sizes: sizeRows.map(r => r.size),
        reviewCount,
    }
}
