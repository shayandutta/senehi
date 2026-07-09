import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import ProductModel from "@/models/Product.model"
import MediaModel from "@/models/Media.model"
import UserModel from "@/models/User.model"
import ReviewModel from "@/models/Review.model"

// Public: recent, positive reviews for the homepage testimonial carousel.
export async function GET(request) {
    try {
        await connectDB()

        const limit = Math.min(parseInt(request.nextUrl.searchParams.get('limit')) || 12, 24)

        const testimonials = await ReviewModel.aggregate([
            { $match: { deletedAt: null, rating: { $gte: 4 } } },
            { $sort: { createdAt: -1 } },
            { $limit: limit * 2 },
            {
                $lookup: {
                    from: 'products',
                    localField: 'product',
                    foreignField: '_id',
                    as: 'productData',
                },
            },
            { $unwind: '$productData' },
            { $match: { 'productData.deletedAt': null } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'user',
                    foreignField: '_id',
                    as: 'userData',
                },
            },
            { $unwind: { path: '$userData', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'medias',
                    let: { firstMedia: { $arrayElemAt: ['$productData.media', 0] } },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$firstMedia'] } } },
                        { $project: { secure_url: 1, alt: 1 } },
                    ],
                    as: 'mediaData',
                },
            },
            { $unwind: { path: '$mediaData', preserveNullAndEmptyArrays: true } },
            { $limit: limit },
            {
                $project: {
                    _id: 1,
                    rating: 1,
                    title: 1,
                    review: 1,
                    createdAt: 1,
                    name: { $ifNull: ['$userData.name', 'Verified Buyer'] },
                    avatar: '$userData.avatar.url',
                    productName: '$productData.name',
                    productSlug: '$productData.slug',
                    image: '$mediaData.secure_url',
                },
            },
        ])

        return response(true, 200, 'Testimonials.', testimonials)
    } catch (error) {
        return catchError(error)
    }
}
