import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import { zSchema } from "@/lib/zodSchema"
import ProductVariantModel from "@/models/ProductVariant.model"
import ProductModel from "@/models/Product.model"

export async function PUT(request) {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const payload = await request.json()
        const schema = zSchema.pick({ _id: true, product: true, sku: true, color: true, size: true, mrp: true, sellingPrice: true, discountPercentage: true, media: true })
        const validate = schema.safeParse(payload)
        if (!validate.success) return response(false, 400, 'Invalid or missing fields.', validate.error)

        const validatedData = validate.data

        const variant = await ProductVariantModel.findOne({ deletedAt: null, _id: validatedData._id }).lean()
        if (!variant) return response(false, 404, 'Data not found.')

        // Vendor can only update variants belonging to their products
        if (vendorScope) {
            const product = await ProductModel.findOne({ _id: variant.product, vendor: vendorScope.vendorId }).lean()
            if (!product) return response(false, 403, 'Variant does not belong to your store.')
        }

        await ProductVariantModel.findByIdAndUpdate(validatedData._id, {
            product: validatedData.product,
            color: validatedData.color,
            size: validatedData.size,
            sku: validatedData.sku,
            mrp: validatedData.mrp,
            sellingPrice: validatedData.sellingPrice,
            discountPercentage: validatedData.discountPercentage,
            media: validatedData.media,
        })

        return response(true, 200, 'Product variant updated successfully.')
    } catch (error) {
        return catchError(error)
    }
}
