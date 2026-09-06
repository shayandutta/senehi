import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import { isValidObjectId } from "mongoose";
import CategoryModel from "@/models/Category.model";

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

        const getCategory = await CategoryModel.findOne(filter).lean()

        if (!getCategory) {
            return response(false, 404, 'Category not found.')
        }

        return response(true, 200, 'Category found.', getCategory)

    } catch (error) {
        return catchError(error)
    }
}