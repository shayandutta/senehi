import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import { zSchema } from "@/lib/zodSchema"
import ProductVariantModel from "@/models/ProductVariant.model"
import ProductModel from "@/models/Product.model"
import MediaModel from "@/models/Media.model"

export async function POST(request) {
    try {
        // Only vendors can create product variants.
        const auth = await isAuthenticated(['vendor'])
        if (!auth.isAuth) {
            return response(false, 403, 'Only vendors can add product variants.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (!vendorScope || vendorScope === false) return response(false, 403, 'Vendor not approved.')
        const payload = await request.json()

        const schema = zSchema.pick({
            product: true,
            sku: true,
            color: true,
            size: true,
            mrp: true,
            sellingPrice: true,
            discountPercentage: true,
            media: true
        })


        const validate = schema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }

        const variantData = validate.data

        // Verify vendor owns the product they're adding a variant for
        if (vendorScope) {
            const product = await ProductModel.findOne({ _id: variantData.product, vendor: vendorScope.vendorId }).lean()
            if (!product) return response(false, 403, 'Product does not belong to your store.')

            if (variantData.media?.length) {
                const ownedCount = await MediaModel.countDocuments({
                    _id: { $in: variantData.media },
                    vendor: vendorScope.vendorId,
                })
                if (ownedCount !== variantData.media.length) {
                    return response(false, 400, 'Select images from your own media library.')
                }
            }
        }

        const newProductVariant = new ProductVariantModel({
            product: variantData.product,
            color: variantData.color,
            size: variantData.size,
            sku: variantData.sku,
            mrp: variantData.mrp,
            sellingPrice: variantData.sellingPrice,
            discountPercentage: variantData.discountPercentage,
            media: variantData.media,
        })

        await newProductVariant.save()

        return response(true, 200, 'Product Variant added successfully.')

    } catch (error) {
        return catchError(error)
    }
}