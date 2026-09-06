import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import BannerModel from '@/models/Banner.model'

export async function GET() {
    try {
        await connectDB()
        const banners = await BannerModel.find({}).sort({ slot: 1 }).lean()

        // public endpoint — only expose what the storefront needs
        const publicBanners = banners.map(b => ({
            slot: b.slot,
            desktop: { secure_url: b.desktop?.secure_url || '' },
            mobile: { secure_url: b.mobile?.secure_url || '' },
        }))

        return response(true, 200, 'Banners fetched.', publicBanners)
    } catch (error) {
        return catchError(error)
    }
}
