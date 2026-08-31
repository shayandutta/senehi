import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { getVendorScope } from "@/lib/getVendorScope";
import MediaModel from "@/models/Media.model";
import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/authentication";
import mongoose from "mongoose";

export async function GET(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) {
            return response(false, 403, 'Unauthorized.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const searchParams = request.nextUrl.searchParams;
        const page = parseInt(searchParams.get('page'), 10) || 0
        const limit = parseInt(searchParams.get('limit'), 10) || 10
        const deleteType = searchParams.get('deleteType')
        const vendorParam = searchParams.get('vendor')

        // SD => soft delete, PD => permanent delete
        let filter = {}
        if (deleteType === 'SD') {
            filter = { deletedAt: null }
        } else if (deleteType === 'PD') {
            filter = { deletedAt: { $ne: null } }
        }

        // a vendor only ever sees its own media; superadmin sees all,
        // or one vendor's when ?vendor= is passed
        if (vendorScope) {
            filter.vendor = vendorScope.vendorId
        } else if (vendorParam && mongoose.isValidObjectId(vendorParam)) {
            filter.vendor = new mongoose.Types.ObjectId(vendorParam)
        }

        const mediaData = await MediaModel.find(filter).sort({ createdAt: -1 }).skip(page * limit).limit(limit).lean()
        const totalMedia = await MediaModel.countDocuments(filter)

        return NextResponse.json({
            mediaData: mediaData,
            hasMore: ((page + 1) * limit) < totalMedia
        })

    } catch (error) {
        return catchError(error)
    }
}
