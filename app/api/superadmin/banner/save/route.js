import { isAuthenticated } from '@/lib/authentication'
import cloudinary from '@/lib/cloudinary'
import { connectDB } from '@/lib/databaseConnection'
import { catchError, response } from '@/lib/helperFunction'
import BannerModel from '@/models/Banner.model'

export async function POST(request) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { slot, type, public_id } = await request.json()

        if (!slot || !type || typeof public_id !== 'string' || !public_id) {
            return response(false, 400, 'Missing required fields.')
        }
        if (![1, 2, 3].includes(Number(slot))) {
            return response(false, 400, 'Invalid slot.')
        }
        if (!['desktop', 'mobile'].includes(type)) {
            return response(false, 400, 'Invalid type.')
        }

        // verify the upload actually exists in our Cloudinary account and is an
        // image of a usable size — never trust the URL the client sends
        let resource
        try {
            resource = await cloudinary.api.resource(public_id, { resource_type: 'image' })
        } catch (_) {
            return response(false, 400, 'Uploaded image could not be verified. Please try again.')
        }

        const minWidth = type === 'desktop' ? 1200 : 600
        if (resource.width < minWidth) {
            return response(false, 400, `Image is too small for a ${type} banner (needs at least ${minWidth}px wide, got ${resource.width}px).`)
        }

        const secure_url = resource.secure_url

        // look up the currently stored image server-side and delete it from
        // cloudinary if we're replacing it (client never drives the delete target)
        const existing = await BannerModel.findOne({ slot: Number(slot) }).lean()
        const old_public_id = existing?.[type]?.public_id
        if (old_public_id && old_public_id !== public_id) {
            try { await cloudinary.uploader.destroy(old_public_id) } catch (_) {}
        }

        const banner = await BannerModel.findOneAndUpdate(
            { slot: Number(slot) },
            { $set: { [`${type}.public_id`]: public_id, [`${type}.secure_url`]: secure_url } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        )

        return response(true, 200, 'Banner saved.', banner)
    } catch (error) {
        return catchError(error)
    }
}
