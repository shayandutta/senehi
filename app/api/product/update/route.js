import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import { zSchema } from "@/lib/zodSchema"
import { z } from "zod"
import ProductModel from "@/models/Product.model"
import CategoryModel from "@/models/Category.model"
import { encode } from "entities"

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

        const schema = zSchema.pick({
            _id: true,
            slug: true,
            category: true,
            mrp: true,
            sellingPrice: true,
            discountPercentage: true,
            description: true,
            media: true
        }).extend({
            name: z.string().trim().min(2, 'Product name is required.').max(150, 'Name is too long.'),
        })
        const validate = schema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }

        const validatedData = validate.data

        const productFilter = { deletedAt: null, _id: validatedData._id }
        if (vendorScope) productFilter.vendor = vendorScope.vendorId
        const getProduct = await ProductModel.findOne(productFilter)
        if (!getProduct) {
            return response(false, 404, 'Data not found.')
        }

        // a vendor can only file products under its own categories
        if (vendorScope) {
            const ownsCategory = await CategoryModel.exists({
                _id: validatedData.category,
                vendor: vendorScope.vendorId,
                deletedAt: null,
            })
            if (!ownsCategory) return response(false, 400, 'Select one of your own categories.')
        }

        getProduct.name = validatedData.name
        getProduct.slug = validatedData.slug
        getProduct.category = validatedData.category
        getProduct.mrp = validatedData.mrp
        getProduct.sellingPrice = validatedData.sellingPrice
        getProduct.discountPercentage = validatedData.discountPercentage
        getProduct.description = encode(validatedData.description)
        getProduct.media = validatedData.media
        await getProduct.save()

        return response(true, 200, 'Product updated successfully.')

    } catch (error) {
        return catchError(error)
    }
}