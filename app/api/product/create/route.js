import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import { zSchema } from "@/lib/zodSchema"
import { z } from "zod"
import ProductModel from "@/models/Product.model"
import CategoryModel from "@/models/Category.model"
import MediaModel from "@/models/Media.model"
import { encode } from "entities"

export async function POST(request) {
    try {
        // Only vendors can create products.
        const auth = await isAuthenticated(['vendor'])
        if (!auth.isAuth) {
            return response(false, 403, 'Only vendors can add products.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (!vendorScope || vendorScope === false) return response(false, 403, 'Vendor not approved.')
        const payload = await request.json()

        const schema = zSchema.pick({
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

        const productData = validate.data

        // the chosen category must belong to this vendor
        const ownsCategory = await CategoryModel.exists({
            _id: productData.category,
            vendor: vendorScope.vendorId,
            deletedAt: null,
        })
        if (!ownsCategory) return response(false, 400, 'Select one of your own categories.')

        // all chosen media must belong to this vendor
        if (productData.media?.length) {
            const ownedCount = await MediaModel.countDocuments({
                _id: { $in: productData.media },
                vendor: vendorScope.vendorId,
            })
            if (ownedCount !== productData.media.length) {
                return response(false, 400, 'Select images from your own media library.')
            }
        }

        const newProduct = new ProductModel({
            name: productData.name,
            slug: productData.slug,
            category: productData.category,
            mrp: productData.mrp,
            sellingPrice: productData.sellingPrice,
            discountPercentage: productData.discountPercentage,
            description: encode(productData.description),
            media: productData.media,
            vendor: vendorScope?.vendorId ?? null,
        })

        await newProduct.save()

        return response(true, 200, 'Product added successfully.')

    } catch (error) {
        return catchError(error)
    }
}