import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import VendorModel from "@/models/Vendor.model";
import UserModel from "@/models/User.model"; // registers User schema for .populate
import ProductModel from "@/models/Product.model";
import OrderModel from "@/models/Order.model";

export async function GET(request, { params }) {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()

        const { id } = await params

        const vendor = await VendorModel.findOne({ _id: id, deletedAt: null })
            .populate('user', 'name email phone createdAt')
            .lean()

        if (!vendor) return response(false, 404, 'Vendor not found.')

        const [productCount, orderStats, monthlySales] = await Promise.all([
            ProductModel.countDocuments({ vendor: id, deletedAt: null }),
            OrderModel.aggregate([
                { $match: { deletedAt: null } },
                { $unwind: '$products' },
                { $match: { 'products.vendor': vendor._id } },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        revenue: { $sum: '$products.vendorEarning' },
                        commission: { $sum: '$products.platformCommission' }
                    }
                }
            ]),
            OrderModel.aggregate([
                { $match: { deletedAt: null, paymentStatus: 'paid' } },
                { $unwind: '$products' },
                { $match: { 'products.vendor': vendor._id } },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' }
                        },
                        revenue: { $sum: '$products.vendorEarning' },
                        commission: { $sum: '$products.platformCommission' },
                        orders: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': -1, '_id.month': -1 } },
                { $limit: 12 }
            ])
        ])

        const totalRevenue = orderStats.reduce((s, x) => s + x.revenue, 0)
        const totalCommission = orderStats.reduce((s, x) => s + x.commission, 0)
        const totalOrders = orderStats.reduce((s, x) => s + x.count, 0)

        return response(true, 200, 'Vendor detail', {
            vendor,
            stats: {
                products: productCount,
                orders: totalOrders,
                revenue: totalRevenue,
                commission: totalCommission,
                byStatus: orderStats
            },
            monthlySales
        })
    } catch (error) {
        return catchError(error)
    }
}
