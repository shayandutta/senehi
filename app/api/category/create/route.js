import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import { zSchema } from "@/lib/zodSchema"
import { z } from "zod"
import CategoryModel from "@/models/Category.model"

export async function POST(request) {
    try {
        // categories belong to a vendor — only vendors create them
        const auth = await isAuthenticated(['vendor'])
        if (!auth.isAuth) {
            return response(false, 403, 'Only vendors can add categories.')
        }

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (!vendorScope || vendorScope === false) return response(false, 403, 'Vendor not approved.')

        const payload = await request.json()

        const schema = zSchema.pick({ slug: true }).extend({
            name: z.string().trim().min(2, 'Category name is required.').max(80, 'Name is too long.'),
        })

        const validate = schema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }

        const { name, slug } = validate.data

        const newCategory = new CategoryModel({
            name, slug, vendor: vendorScope.vendorId,
        })

        await newCategory.save()

        return response(true, 200, 'Category added successfully.')

    } catch (error) {
        return catchError(error)
    }
}
