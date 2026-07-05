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
        const { slot, type, public_id, secure_url, old_public_id } = await request.json()

        if (!slot || !type || !secure_url || !public_id) {
            return response(false, 400, 'Missing required fields.')
        }
        if (![1, 2, 3].includes(Number(slot))) {
            return response(false, 400, 'Invalid slot.')
        }
        if (!['desktop', 'mobile'].includes(type)) {
            return response(false, 400, 'Invalid type.')
        }

        // delete old image from cloudinary if replacing
        if (old_public_id) {
            try { await cloudinary.uploader.destroy(old_public_id) } catch (_) {}
        }

        const banner = await BannerModel.findOneAndUpdate(
            { slot: Number(slot) },
            { $set: { [`${type}.public_id`]: public_id, [`${type}.secure_url`]: secure_url } },
            { upsert: true, new: true }
        )

        return response(true, 200, 'Banner saved.', banner)
    } catch (error) {
        return catchError(error)
    }
}
