import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import { isAuthenticated } from "@/lib/authentication";
import OrderModel from "@/models/Order.model";
import ProductModel from "@/models/Product.model";
import CategoryModel from "@/models/Category.model";
import UserModel from "@/models/User.model";
import VendorModel from "@/models/Vendor.model";
import ReviewModel from "@/models/Review.model";

const CONFIRMED = ['pending', 'processing', 'shipped', 'delivered']
const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1)

export async function GET() {
    try {
        const auth = await isAuthenticated(['superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()

        const now = new Date()
        const thisMonth = startOfMonth(now)
        const lastMonth = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 1, 1))
        const twelveAgo = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 11, 1))
        const confirmed = { deletedAt: null, status: { $in: CONFIRMED } }

        const [
            vendorsByStatus,
            totalProducts,
            totalCategories,
            totalCustomers,
            totalReviews,
            lifetime,
            thisMonthAgg,
            lastMonthAgg,
            orderStatusAgg,
            monthlyAgg,
            topVendors,
            recentVendors,
        ] = await Promise.all([
            VendorModel.aggregate([
                { $match: { deletedAt: null } },
                { $group: { _id: '$status', n: { $sum: 1 } } },
            ]),
            ProductModel.countDocuments({ deletedAt: null }),
            CategoryModel.countDocuments({ deletedAt: null }),
            UserModel.countDocuments({ role: 'user', deletedAt: null }),
            ReviewModel.countDocuments({ deletedAt: null }),
            OrderModel.aggregate([
                { $match: confirmed },
                { $group: { _id: null, gmv: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
            ]),
            OrderModel.aggregate([
                { $match: { ...confirmed, createdAt: { $gte: thisMonth } } },
                { $group: { _id: null, gmv: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
            ]),
            OrderModel.aggregate([
                { $match: { ...confirmed, createdAt: { $gte: lastMonth, $lt: thisMonth } } },
                { $group: { _id: null, gmv: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
            ]),
            OrderModel.aggregate([
                { $match: { deletedAt: null } },
                { $group: { _id: '$status', n: { $sum: 1 } } },
            ]),
            OrderModel.aggregate([
                { $match: { ...confirmed, createdAt: { $gte: twelveAgo } } },
                {
                    $group: {
                        _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
                        gmv: { $sum: '$totalAmount' },
                        orders: { $sum: 1 },
                    },
                },
            ]),
            VendorModel.aggregate([
                { $match: { deletedAt: null } },
                {
                    $lookup: {
                        from: 'orders',
                        let: { vid: '$_id' },
                        pipeline: [
                            { $match: { deletedAt: null, status: { $in: CONFIRMED } } },
                            { $unwind: '$products' },
                            { $match: { $expr: { $eq: ['$products.vendor', '$$vid'] } } },
                            {
                                $group: {
                                    _id: null,
                                    gross: { $sum: { $multiply: ['$products.sellingPrice', '$products.qty'] } },
                                    commission: { $sum: '$products.platformCommission' },
                                    vendorEarning: { $sum: '$products.vendorEarning' },
                                    units: { $sum: '$products.qty' },
                                    orderIds: { $addToSet: '$_id' },
                                },
                            },
                        ],
                        as: 's',
                    },
                },
                { $unwind: { path: '$s', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        storeName: 1, storeSlug: 1, status: 1, commissionRate: 1,
                        gross: { $ifNull: ['$s.gross', 0] },
                        commission: { $ifNull: ['$s.commission', 0] },
                        vendorEarning: { $ifNull: ['$s.vendorEarning', 0] },
                        units: { $ifNull: ['$s.units', 0] },
                        orderCount: { $size: { $ifNull: ['$s.orderIds', []] } },
                    },
                },
                { $sort: { gross: -1 } },
                { $limit: 10 },
            ]),
            VendorModel.find({ deletedAt: null }).sort({ createdAt: -1 }).limit(6)
                .populate('user', 'name email').lean(),
        ])

        const vendors = { total: 0, pending: 0, approved: 0, rejected: 0, suspended: 0 }
        vendorsByStatus.forEach(v => { vendors[v._id] = v.n; vendors.total += v.n })

        const lt = lifetime[0] || {}
        const tm = thisMonthAgg[0] || {}
        const lm = lastMonthAgg[0] || {}
        const momPct = lm.gmv > 0 ? Math.round(((tm.gmv - lm.gmv) / lm.gmv) * 100) : (tm.gmv > 0 ? 100 : 0)

        const totalCommission = topVendors.reduce((a, v) => a + v.commission, 0)

        const orderStatus = Object.fromEntries(orderStatusAgg.map(s => [s._id, s.n]))

        const monthly = []
        for (let i = 11; i >= 0; i--) {
            const dt = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const hit = monthlyAgg.find(x => x._id.y === dt.getFullYear() && x._id.m === dt.getMonth() + 1)
            monthly.push({
                label: dt.toLocaleString('en-US', { month: 'short' }),
                gmv: Math.round(hit?.gmv || 0),
                orders: hit?.orders || 0,
            })
        }

        return response(true, 200, 'Superadmin dashboard.', {
            vendors,
            catalogue: { products: totalProducts, categories: totalCategories },
            customers: totalCustomers,
            reviews: totalReviews,
            gmv: { lifetime: Math.round(lt.gmv || 0), thisMonth: Math.round(tm.gmv || 0), lastMonth: Math.round(lm.gmv || 0), momPct },
            orders: { lifetime: lt.orders || 0, thisMonth: tm.orders || 0, byStatus: orderStatus },
            commissionEarned: Math.round(totalCommission),
            monthly,
            topVendors: topVendors.map(v => ({
                _id: String(v._id), storeName: v.storeName, storeSlug: v.storeSlug, status: v.status,
                commissionRate: v.commissionRate, gross: Math.round(v.gross), commission: Math.round(v.commission),
                vendorEarning: Math.round(v.vendorEarning), units: v.units, orderCount: v.orderCount,
            })),
            recentVendors: recentVendors.map(v => ({
                _id: String(v._id), storeName: v.storeName, status: v.status,
                email: v.user?.email, createdAt: v.createdAt,
            })),
        })
    } catch (error) {
        return catchError(error)
    }
}
