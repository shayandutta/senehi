import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import ProductModel from "@/models/Product.model";

export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const payload = await request.json()
        const ids = payload.ids || []
        const deleteType = payload.deleteType

        if (!Array.isArray(ids) || ids.length === 0) return response(false, 400, 'Invalid or empty id list.')
        if (!['SD', 'RSD'].includes(deleteType)) return response(false, 400, 'Delete type must be SD or RSD.')

        const ownerFilter = { _id: { $in: ids }, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const data = await ProductModel.find(ownerFilter).lean()
        if (!data.length) return response(false, 404, 'Data not found.')

        if (deleteType === 'RSD') {
            // block restore if a live product already uses the same slug
            for (const p of data) {
                const clash = await ProductModel.findOne({
                    _id: { $nin: ids },
                    deletedAt: null,
                    slug: p.slug,
                }).lean()
                if (clash) {
                    return response(false, 409, `Cannot restore "${p.name}" — a product with the slug "${p.slug}" already exists. Rename or remove it first.`)
                }
            }
        }

        const updateVal = deleteType === 'SD' ? new Date().toISOString() : null
        await ProductModel.updateMany(ownerFilter, { $set: { deletedAt: updateVal } })

        return response(true, 200, deleteType === 'SD' ? 'Data moved into trash.' : 'Data restored.')
    } catch (error) {
        return catchError(error)
    }
}

export async function DELETE(request) {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const payload = await request.json()
        const ids = payload.ids || []

        if (!Array.isArray(ids) || ids.length === 0) return response(false, 400, 'Invalid or empty id list.')

        const ownerFilter = { _id: { $in: ids }, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const data = await ProductModel.find(ownerFilter).lean()
        if (!data.length) return response(false, 404, 'Data not found.')

        await ProductModel.deleteMany(ownerFilter)
        return response(true, 200, 'Data deleted permanently.')
    } catch (error) {
        return catchError(error)
    }
}
