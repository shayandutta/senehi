import cloudinary from "@/lib/cloudinary";
import { connectDB } from "@/lib/databaseConnection";
import { catchError,  response } from "@/lib/helperFunction";
import MediaModel from "@/models/Media.model";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import mongoose from "mongoose";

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

        const ids = payload.ids || []
        const deleteType = payload.deleteType

        if (!Array.isArray(ids) || ids.length === 0) {
            return response(false, 400, 'Invalid or empty id list.')
        }

        const ownerFilter = { _id: { $in: ids }, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const media = await MediaModel.find(ownerFilter).lean()
        if (!media.length) {
            return response(false, 404, 'Data not found.')
        }

        if (!['SD', 'RSD'].includes(deleteType)) {
            return response(false, 400, 'Invalid delet operation. Delete type should be SD or RSD for this route.')
        }

        if (deleteType === 'SD') {
            await MediaModel.updateMany(ownerFilter, { $set: { deletedAt: new Date().toISOString() } });
        } else {
            await MediaModel.updateMany(ownerFilter, { $set: { deletedAt: null } });
        }



        return response(true, 200, deleteType === 'SD' ? 'Data moved into trash.' : "Data restored.")

    } catch (error) {
        return catchError(error)
    }
}


export async function DELETE(request) {

    const session = await mongoose.startSession()
    session.startTransaction()

    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) {
            return response(false, 403, 'Unauthorized.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const payload = await request.json()

        const ids = payload.ids || []
        const deleteType = payload.deleteType

        if (!Array.isArray(ids) || ids.length === 0) {
            return response(false, 400, 'Invalid or empty id list.')
        }

        const ownerFilter = { _id: { $in: ids }, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const media = await MediaModel.find(ownerFilter).session(session).lean()
        if (!media.length) {
            return response(false, 404, 'Data not found.')
        }

        if (!deleteType === 'PD') {
            return response(false, 400, 'Invalid delet operation. Delete type should be PD for this route.')
        }

        await MediaModel.deleteMany(ownerFilter).session(session)


        // delete all media from cloudinary.  
        const publicIds = media.map(m => m.public_id)

        try {
            await cloudinary.api.delete_resources(publicIds)
        } catch (error) {
            await session.abortTransaction()
            session.endSession()
        }

        await session.commitTransaction()
        session.endSession()

        return response(true, 200, 'Data deleted permanently')
    } catch (error) {
        await session.abortTransaction()
        session.endSession()
        return catchError(error)
    }
}