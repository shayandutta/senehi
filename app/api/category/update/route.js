import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import { zSchema } from "@/lib/zodSchema"
import { z } from "zod"
import CategoryModel from "@/models/Category.model"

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

        const schema = zSchema.pick({ _id: true, slug: true }).extend({
            name: z.string().trim().min(2, 'Category name is required.').max(80, 'Name is too long.'),
        })

        const validate = schema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }

        const { _id, name, slug } = validate.data

        const ownerFilter = { deletedAt: null, _id, ...(vendorScope ? { vendor: vendorScope.vendorId } : {}) }
        const getCategory = await CategoryModel.findOne(ownerFilter)
        if (!getCategory) {
            return response(false, 404, 'Data not found.')
        }

        getCategory.name = name
        getCategory.slug = slug
        await getCategory.save()

        return response(true, 200, 'Category updated successfully.')

    } catch (error) {
        return catchError(error)
    }
}
