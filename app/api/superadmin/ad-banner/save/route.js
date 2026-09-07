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
        const { type, public_id, href } = await request.json()

        // href-only update (no image change)
        if (typeof href === 'string' && !type && !public_id) {
            const updated = await AdBannerModel.findOneAndUpdate(
                { key: 'home_ad' },
                { $set: { href: href.trim() || '/shop' } },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            )
            return response(true, 200, 'Link saved.', updated)
        }

        if (!type || typeof public_id !== 'string' || !public_id) {
            return response(false, 400, 'Missing required fields.')
        }
        if (!['desktop', 'mobile'].includes(type)) {
            return response(false, 400, 'Invalid type.')
        }

        // verify the upload exists in our Cloudinary account — never trust the client URL
        let resource
        try {
            resource = await cloudinary.api.resource(public_id, { resource_type: 'image' })
        } catch (_) {
            return response(false, 400, 'Uploaded image could not be verified. Please try again.')
        }

        const minWidth = type === 'desktop' ? 1200 : 600
        if (resource.width < minWidth) {
            return response(false, 400, `Image is too small for a ${type} advertisement (needs at least ${minWidth}px wide, got ${resource.width}px).`)
        }

        const secure_url = resource.secure_url

        // delete the previous image server-side if we're replacing it
        const existing = await AdBannerModel.findOne({ key: 'home_ad' }).lean()
        const old_public_id = existing?.[type]?.public_id
        if (old_public_id && old_public_id !== public_id) {
            try { await cloudinary.uploader.destroy(old_public_id) } catch (_) {}
        }

        const banner = await AdBannerModel.findOneAndUpdate(
            { key: 'home_ad' },
            {
                $set: { [`${type}.public_id`]: public_id, [`${type}.secure_url`]: secure_url },
                ...(typeof href === 'string' ? { href: href.trim() || '/shop' } : {}),
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        )

        return response(true, 200, 'Advertisement banner saved.', banner)
    } catch (error) {
        return catchError(error)
    }
}
