import { connectDB } from "@/lib/databaseConnection";
import { catchError,   response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import MediaModel from "@/models/Media.model";
import { isValidObjectId } from "mongoose";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) {
            return response(false, 403, 'Unauthorized.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const payload = await request.json()

        const schema = zSchema.pick({
            _id: true,
            alt: true,
            title: true
        })

        const validate = schema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing field.', validate.error)
        }

        const { _id, alt, title } = validate.data
        if (!isValidObjectId(_id)) {
            return response(false, 400, 'Invalid object id.')
        }


        const getMedia = await MediaModel.findOne({
            _id,
            ...(vendorScope ? { vendor: vendorScope.vendorId } : {}),
        })
        if (!getMedia) {
            return response(false, 404, 'Media not found.')
        }

        getMedia.alt = alt
        getMedia.title = title

        await getMedia.save()


        return response(true, 200, 'Media updated successfully.')

    } catch (error) {
        return catchError(error)
    }
}