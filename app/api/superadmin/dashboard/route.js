import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import OrderModel from "@/models/Order.model";
import ProductModel from "@/models/Product.model";
import UserModel from "@/models/User.model";
import VendorModel from "@/models/Vendor.model";

export async function GET() {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()

        const [
            totalVendors,
            pendingVendors,
            approvedVendors,
            totalProducts,
            totalCustomers,
            gmvResult,
            commissionResult,
            orderCount,
            vendorBreakdown
        ] = await Promise.all([
            VendorModel.countDocuments({ deletedAt: null }),
            VendorModel.countDocuments({ status: 'pending', deletedAt: null }),
            VendorModel.countDocuments({ status: 'approved', deletedAt: null }),
            ProductModel.countDocuments({ deletedAt: null }),
            UserModel.countDocuments({ role: 'user', deletedAt: null }),
            OrderModel.aggregate([
                { $match: { deletedAt: null, paymentStatus: 'paid' } },
                { $group: { _id: null, gmv: { $sum: '$totalAmount' } } }
            ]),
            OrderModel.aggregate([
                { $match: { deletedAt: null, paymentStatus: 'paid' } },
                { $unwind: '$products' },
                { $group: { _id: null, commission: { $sum: '$products.platformCommission' } } }
            ]),
            OrderModel.countDocuments({ deletedAt: null }),
            VendorModel.aggregate([
                { $match: { status: 'approved', deletedAt: null } },
                {
                    $lookup: {
                        from: 'orders',
                        let: { vendorId: '$_id' },
                        pipeline: [
                            { $match: { deletedAt: null, paymentStatus: 'paid' } },
                            { $unwind: '$products' },
                            { $match: { $expr: { $eq: ['$products.vendor', '$$vendorId'] } } },
                            {
                                $group: {
                                    _id: null,
                                    revenue: { $sum: '$products.vendorEarning' },
                                    commission: { $sum: '$products.platformCommission' },
                                    orders: { $addToSet: '$_id' }
                                }
                            }
                        ],
                        as: 'stats'
                    }
                },
                { $unwind: { path: '$stats', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        storeName: 1,
                        storeSlug: 1,
                        status: 1,
                        commissionRate: 1,
                        revenue: { $ifNull: ['$stats.revenue', 0] },
                        commission: { $ifNull: ['$stats.commission', 0] },
                        orderCount: { $size: { $ifNull: ['$stats.orders', []] } }
                    }
                },
                { $sort: { revenue: -1 } },
                { $limit: 10 }
            ])
        ])

        return response(true, 200, 'Dashboard data', {
            vendors: { total: totalVendors, pending: pendingVendors, approved: approvedVendors },
            products: totalProducts,
            customers: totalCustomers,
            orders: orderCount,
            gmv: gmvResult[0]?.gmv ?? 0,
            totalCommission: commissionResult[0]?.commission ?? 0,
            topVendors: vendorBreakdown
        })
    } catch (error) {
        return catchError(error)
    }
}
