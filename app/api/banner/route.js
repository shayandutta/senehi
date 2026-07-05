import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import BannerModel from '@/models/Banner.model'

export async function GET() {
    try {
        await connectDB()
        const banners = await BannerModel.find({}).sort({ slot: 1 }).lean()
        return response(true, 200, 'Banners fetched.', banners)
    } catch (error) {
        return catchError(error)
    }
}
