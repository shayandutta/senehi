import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import VendorModel from "@/models/Vendor.model";
import ProductModel from "@/models/Product.model";
import ReviewModel from "@/models/Review.model";
import MediaModel from "@/models/Media.model"; // registers Media schema for .populate

export async function GET(request, { params }) {
    try {
        await connectDB()

        const { slug } = await params

        const vendor = await VendorModel.findOne({ storeSlug: slug, status: 'approved', deletedAt: null })
            .select('storeName storeSlug storeDescription logo banner contactEmail contactPhone address createdAt')
            .lean()

        if (!vendor) return response(false, 404, 'Store not found.')

        const { searchParams } = request.nextUrl
        const page = parseInt(searchParams.get('page') || '0')
        const limit = parseInt(searchParams.get('limit') || '12')

        const [products, productCount, ratingStats] = await Promise.all([
            ProductModel.find({ vendor: vendor._id, deletedAt: null })
                .sort({ createdAt: -1 })
                .skip(page * limit)
                .limit(limit + 1)
                .populate('media', 'secure_url')
                .lean(),
            ProductModel.countDocuments({ vendor: vendor._id, deletedAt: null }),
            ReviewModel.aggregate([
                {
                    $lookup: {
                        from: 'products',
                        localField: 'product',
                        foreignField: '_id',
                        as: 'productData'
                    }
                },
                { $unwind: '$productData' },
                { $match: { 'productData.vendor': vendor._id, deletedAt: null } },
                {
                    $group: {
                        _id: null,
                        avgRating: { $avg: { $toDouble: '$rating' } },
                        reviewCount: { $sum: 1 }
                    }
                }
            ])
        ])

        const hasMore = products.length > limit
        if (hasMore) products.pop()

        return response(true, 200, 'Store data', {
            vendor,
            products,
            productCount,
            avgRating: ratingStats[0]?.avgRating ?? null,
            reviewCount: ratingStats[0]?.reviewCount ?? 0,
            hasMore,
            nextPage: hasMore ? page + 1 : null
        })
    } catch (error) {
        return catchError(error)
    }
}
