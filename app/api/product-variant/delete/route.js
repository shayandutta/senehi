import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import { getVendorScope } from "@/lib/getVendorScope";
import ProductVariantModel from "@/models/ProductVariant.model";
import ProductModel from "@/models/Product.model";

async function getOwnerVariantIds(ids, vendorScope) {
    if (!vendorScope) return ids
    // Get vendor's product IDs first
    const products = await ProductModel.find({ vendor: vendorScope.vendorId }).select('_id').lean()
    const productIds = products.map(p => p._id)
    // Filter variants to only those belonging to vendor's products
    const variants = await ProductVariantModel.find({ _id: { $in: ids }, product: { $in: productIds } }).select('_id').lean()
    return variants.map(v => v._id)
}

export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const { ids, deleteType } = await request.json()
        if (!Array.isArray(ids) || !ids.length) return response(false, 400, 'Invalid or empty id list.')
        if (!['SD', 'RSD'].includes(deleteType)) return response(false, 400, 'Delete type must be SD or RSD.')

        const ownedIds = await getOwnerVariantIds(ids, vendorScope)
        if (!ownedIds.length) return response(false, 404, 'Data not found.')

        if (deleteType === 'RSD') {
            // block restore if a live variant already uses the same SKU
            const restoring = await ProductVariantModel.find({ _id: { $in: ownedIds } }).select('sku').lean()
            for (const v of restoring) {
                const clash = await ProductVariantModel.findOne({
                    _id: { $nin: ownedIds },
                    deletedAt: null,
                    sku: v.sku,
                }).lean()
                if (clash) {
                    return response(false, 409, `Cannot restore variant — SKU "${v.sku}" is already in use. Change or remove it first.`)
                }
            }
        }

        const updateVal = deleteType === 'SD' ? new Date().toISOString() : null
        await ProductVariantModel.updateMany({ _id: { $in: ownedIds } }, { $set: { deletedAt: updateVal } })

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

        const { ids } = await request.json()
        if (!Array.isArray(ids) || !ids.length) return response(false, 400, 'Invalid or empty id list.')

        const ownedIds = await getOwnerVariantIds(ids, vendorScope)
        if (!ownedIds.length) return response(false, 404, 'Data not found.')

        await ProductVariantModel.deleteMany({ _id: { $in: ownedIds } })
        return response(true, 200, 'Data deleted permanently.')
    } catch (error) {
        return catchError(error)
    }
}
