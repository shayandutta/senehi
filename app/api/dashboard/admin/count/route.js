import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import CategoryModel from "@/models/Category.model"
import OrderModel from "@/models/Order.model"
import ProductModel from "@/models/Product.model"
import UserModel from "@/models/User.model"

export async function GET() {
    try {
        const auth = await isAuthenticated(['admin', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')

        if (vendorScope) {
            // Vendor-scoped stats
            const [product, order] = await Promise.all([
                ProductModel.countDocuments({ deletedAt: null, vendor: vendorScope.vendorId }),
                OrderModel.countDocuments({ deletedAt: null, 'products.vendor': vendorScope.vendorId }),
            ])
            return response(true, 200, 'Dashboard count.', { category: null, product, customers: null, order })
        }

        // Superadmin / legacy admin: platform-wide stats
        const [category, product, customers, order] = await Promise.all([
            CategoryModel.countDocuments({ deletedAt: null }),
            ProductModel.countDocuments({ deletedAt: null }),
            UserModel.countDocuments({ deletedAt: null, role: 'user' }),
            OrderModel.countDocuments({ deletedAt: null }),
        ])

        return response(true, 200, 'Dashboard count.', { category, product, customers, order })
    } catch (error) {
        return catchError(error)
    }
}
