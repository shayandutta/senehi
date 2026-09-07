import { isAuthenticated } from '@/lib/authentication'
import cloudinary from '@/lib/cloudinary'
import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import AdBannerModel from '@/models/AdBanner.model'

export async function POST(request) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { type } = await request.json()

        if (!['desktop', 'mobile'].includes(type)) return response(false, 400, 'Invalid type.')

        const banner = await AdBannerModel.findOne({ key: 'home_ad' })
        if (!banner) return response(false, 404, 'Ad banner not found.')

        const public_id = banner[type]?.public_id
        if (public_id) {
            try { await cloudinary.uploader.destroy(public_id) } catch (_) {}
        }

        banner[type] = { public_id: '', secure_url: '' }
        await banner.save()

        return response(true, 200, 'Advertisement banner deleted.')
    } catch (error) {
        return catchError(error)
    }
}
