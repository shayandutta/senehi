import { connectDB } from "@/lib/databaseConnection";
import { catchError,   response } from "@/lib/helperFunction";
import MediaModel from "@/models/Media.model";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import { isValidObjectId } from "mongoose";

export async function GET(request, { params }) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) {
            return response(false, 403, 'Unauthorized.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const getParams = await params
        const id = getParams.id

        if (!isValidObjectId(id)) {
            return response(false, 400, 'Invalid object id.')
        }

        const filter = {
            deletedAt: null,
            _id: id,
            ...(vendorScope ? { vendor: vendorScope.vendorId } : {}),
        }

        const getMedia = await MediaModel.findOne(filter).lean()

        if (!getMedia) {
            return response(false, 404, 'Media not found.')
        }

        return response(true, 200, 'Media found.', getMedia)

    } catch (error) {
        return catchError(error)
    }
}