import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import CategoryModel from "@/models/Category.model";

export async function GET(request) {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) {
            return response(false, 403, 'Unauthorized.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const filter = {
            deletedAt: null,
            ...(vendorScope ? { vendor: vendorScope.vendorId } : {}),
        }

        const getCategory = await CategoryModel.find(filter).sort({ createdAt: -1 }).lean()

        if (!getCategory) {
            return response(false, 404, 'Collection empty.')
        }

        return response(true, 200, 'Data found.', getCategory)


    } catch (error) {
        return catchError(error)
    }
}