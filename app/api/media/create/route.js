import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import cloudinary from "@/lib/cloudinary";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import MediaModel from "@/models/Media.model";

export async function POST(request) {
    const payload = await request.json()

    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) {
            return response(false, 403, 'Unauthorized.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const items = Array.isArray(payload) ? payload : [payload]
        // media is owned by the uploading vendor (null for a superadmin upload)
        const withOwner = items.map(m => ({ ...m, vendor: vendorScope?.vendorId ?? null }))

        const newMedia = await MediaModel.insertMany(withOwner)
        return response(true, 200, 'Media upload successfully.', newMedia)

    } catch (error) {

        if (payload && payload.length > 0) {
            const publicIds = payload.map(data => data.public_id)
            try {
                await cloudinary.api.delete_resources(publicIds)
            } catch (deleteError) {
                error.cloudinary = deleteError
            }
        }

        return catchError(error)
    }
}
