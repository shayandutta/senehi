import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import AdBannerModel from '@/models/AdBanner.model'

export async function GET() {
    try {
        await connectDB()
        const ad = await AdBannerModel.findOne({ key: 'home_ad' }).lean()

        return response(true, 200, 'Ad banner fetched.', {
            href: ad?.href || '/shop',
            desktop: { secure_url: ad?.desktop?.secure_url || '' },
            mobile: { secure_url: ad?.mobile?.secure_url || '' },
        })
    } catch (error) {
        return catchError(error)
    }
}
