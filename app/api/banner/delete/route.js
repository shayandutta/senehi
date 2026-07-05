import { isAuthenticated } from '@/lib/authentication'
import cloudinary from '@/lib/cloudinary'
import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import BannerModel from '@/models/Banner.model'

export async function POST(request) {
    try {
        const auth = await isAuthenticated(['admin', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { slot, type } = await request.json()

        if (!slot || !type) return response(false, 400, 'Missing slot or type.')

        const banner = await BannerModel.findOne({ slot: Number(slot) })
        if (!banner) return response(false, 404, 'Banner not found.')

        const public_id = banner[type]?.public_id
        if (public_id) {
            try { await cloudinary.uploader.destroy(public_id) } catch (_) {}
        }

        banner[type] = { public_id: '', secure_url: '' }
        await banner.save()

        return response(true, 200, 'Banner deleted.')
    } catch (error) {
        return catchError(error)
    }
}
