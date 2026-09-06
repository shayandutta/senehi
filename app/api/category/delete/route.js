import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import CategoryModel from "@/models/Category.model";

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
        if (!['SD', 'RSD'].includes(deleteType)) {
            return response(false, 400, 'Delete type must be SD or RSD.')
        }

        const ownerFilter = { _id: { $in: ids }, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const category = await CategoryModel.find(ownerFilter).lean()
        if (!category.length) {
            return response(false, 404, 'Data not found.')
        }

        if (deleteType === 'SD') {
            await CategoryModel.updateMany(ownerFilter, { $set: { deletedAt: new Date().toISOString() } });
        } else {
            // block restore if a live category in the same store already uses the name/slug
            for (const c of category) {
                const clash = await CategoryModel.findOne({
                    _id: { $nin: ids },
                    deletedAt: null,
                    vendor: c.vendor,
                    $or: [{ name: c.name }, { slug: c.slug }],
                }).lean()
                if (clash) {
                    return response(false, 409, `Cannot restore "${c.name}" — a category with the same name or slug already exists in this store.`)
                }
            }
            await CategoryModel.updateMany(ownerFilter, { $set: { deletedAt: null } });
        }

        return response(true, 200, deleteType === 'SD' ? 'Data moved into trash.' : 'Data restored.')

    } catch (error) {
        return catchError(error)
    }
}

export async function DELETE(request) {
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

        if (!Array.isArray(ids) || ids.length === 0) {
            return response(false, 400, 'Invalid or empty id list.')
        }

        const ownerFilter = { _id: { $in: ids }, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const category = await CategoryModel.find(ownerFilter).lean()
        if (!category.length) {
            return response(false, 404, 'Data not found.')
        }

        await CategoryModel.deleteMany(ownerFilter)

        return response(true, 200, 'Data deleted permanently')
    } catch (error) {
        return catchError(error)
    }
}
