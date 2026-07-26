import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { getVendorScope } from "@/lib/getVendorScope"
import OrderModel from "@/models/Order.model"
import ProductModel from "@/models/Product.model"
import ReviewModel from "@/models/Review.model"
import PayoutModel from "@/models/Payout.model"

// Confirmed = paid / in fulfilment / done. Excludes carts that never paid.
const CONFIRMED = ['pending', 'processing', 'shipped', 'delivered']
const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1)

export async function GET() {
    try {
        const auth = await isAuthenticated(['vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const vendorScope = await getVendorScope(auth)
        if (vendorScope === false) return response(false, 403, 'Vendor not approved.')
        if (!vendorScope) return response(false, 400, 'This view is vendor-only.')

        const vendorId = vendorScope.vendorId
        const now = new Date()
        const thisMonth = startOfMonth(now)
        const lastMonth = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 1, 1))
        const twelveMonthsAgo = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 11, 1))

        const lineMatch = [
            { $match: { deletedAt: null } },
            { $unwind: '$products' },
            { $match: { 'products.vendor': vendorId } },
        ]

        const [
            totalsAgg,
            thisMonthAgg,
            lastMonthAgg,
            statusAgg,
            monthlyAgg,
            topProductsAgg,
            productCount,
            liveOrdersAgg,
            ratingAgg,
            payoutAgg,
            recentOrdersRaw,
        ] = await Promise.all([
            // lifetime totals (confirmed)
            OrderModel.aggregate([
                ...lineMatch,
                { $match: { status: { $in: CONFIRMED } } },
                {
                    $group: {
                        _id: null,
                        gross: { $sum: { $multiply: ['$products.sellingPrice', '$products.qty'] } },
                        net: { $sum: '$products.vendorEarning' },
                        commission: { $sum: '$products.platformCommission' },
                        units: { $sum: '$products.qty' },
                        orderIds: { $addToSet: '$_id' },
                    },
                },
            ]),
            OrderModel.aggregate([
                ...lineMatch,
                { $match: { status: { $in: CONFIRMED }, createdAt: { $gte: thisMonth } } },
                { $group: { _id: null, net: { $sum: '$products.vendorEarning' }, orderIds: { $addToSet: '$_id' } } },
            ]),
            OrderModel.aggregate([
                ...lineMatch,
                { $match: { status: { $in: CONFIRMED }, createdAt: { $gte: lastMonth, $lt: thisMonth } } },
                { $group: { _id: null, net: { $sum: '$products.vendorEarning' }, orderIds: { $addToSet: '$_id' } } },
            ]),
            // orders by status (distinct orders containing this vendor)
            OrderModel.aggregate([
                { $match: { deletedAt: null, 'products.vendor': vendorId } },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            // 12-month revenue + order trend
            OrderModel.aggregate([
                ...lineMatch,
                { $match: { status: { $in: CONFIRMED }, createdAt: { $gte: twelveMonthsAgo } } },
                {
                    $group: {
                        _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
                        revenue: { $sum: '$products.vendorEarning' },
                        orderIds: { $addToSet: '$_id' },
                    },
                },
                { $sort: { '_id.y': 1, '_id.m': 1 } },
            ]),
            // top products by revenue
            OrderModel.aggregate([
                ...lineMatch,
                { $match: { status: { $in: CONFIRMED } } },
                {
                    $group: {
                        _id: '$products.productId',
                        name: { $first: '$products.name' },
                        units: { $sum: '$products.qty' },
                        revenue: { $sum: '$products.vendorEarning' },
                    },
                },
                { $sort: { revenue: -1 } },
                { $limit: 5 },
            ]),
            ProductModel.countDocuments({ deletedAt: null, vendor: vendorId }),
            // orders needing action
            OrderModel.aggregate([
                { $match: { deletedAt: null, 'products.vendor': vendorId, status: { $in: ['pending', 'processing'] } } },
                { $count: 'n' },
            ]),
            // ratings on this vendor's products
            (async () => {
                const products = await ProductModel.find({ vendor: vendorId }).select('_id').lean()
                const ids = products.map((p) => p._id)
                return ReviewModel.aggregate([
                    { $match: { deletedAt: null, product: { $in: ids } } },
                    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
                ])
            })(),
            PayoutModel.aggregate([
                { $match: { vendor: vendorId, deletedAt: null } },
                { $group: { _id: '$status', total: { $sum: '$amount' } } },
            ]),
            OrderModel.find({ deletedAt: null, 'products.vendor': vendorId })
                .sort({ createdAt: -1 })
                .limit(8)
                .select('order_id name totalAmount status createdAt products')
                .lean(),
        ])

        const t = totalsAgg[0] || {}
        const grossRevenue = t.gross || 0
        const netEarnings = t.net || 0
        const commission = t.commission || 0
        const unitsSold = t.units || 0
        const totalOrders = t.orderIds?.length || 0
        const aov = totalOrders ? netEarnings / totalOrders : 0

        const thisMonthNet = thisMonthAgg[0]?.net || 0
        const lastMonthNet = lastMonthAgg[0]?.net || 0
        const momPct = lastMonthNet > 0 ? ((thisMonthNet - lastMonthNet) / lastMonthNet) * 100 : (thisMonthNet > 0 ? 100 : 0)

        const byStatus = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]))

        // fill 12 months
        const monthly = []
        for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const hit = monthlyAgg.find((x) => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1)
            monthly.push({
                label: d.toLocaleString('en-US', { month: 'short' }),
                revenue: Math.round(hit?.revenue || 0),
                orders: hit?.orderIds?.length || 0,
            })
        }

        const paid = payoutAgg.filter((p) => ['approved', 'processing', 'paid'].includes(p._id)).reduce((a, p) => a + p.total, 0)
        const pendingRequest = payoutAgg.find((p) => p._id === 'pending')?.total || 0
        const availableBalance = Math.max(0, netEarnings - paid)

        return response(true, 200, 'Vendor overview.', {
            revenue: {
                gross: Math.round(grossRevenue),
                net: Math.round(netEarnings),
                commission: Math.round(commission),
                thisMonth: Math.round(thisMonthNet),
                lastMonth: Math.round(lastMonthNet),
                momPct: Math.round(momPct),
                aov: Math.round(aov),
            },
            orders: {
                total: totalOrders,
                thisMonth: thisMonthAgg[0]?.orderIds?.length || 0,
                needsAction: liveOrdersAgg[0]?.n || 0,
                byStatus,
            },
            catalogue: { products: productCount, unitsSold },
            ratings: { avg: ratingAgg[0]?.avg ? Number(ratingAgg[0].avg.toFixed(2)) : null, count: ratingAgg[0]?.count || 0 },
            payout: { availableBalance: Math.round(availableBalance), paidOut: Math.round(paid), pendingRequest: Math.round(pendingRequest) },
            monthly,
            topProducts: topProductsAgg.map((p) => ({ name: p.name, units: p.units, revenue: Math.round(p.revenue) })),
            recentOrders: recentOrdersRaw.map((o) => ({
                _id: String(o._id),
                order_id: o.order_id,
                name: o.name,
                status: o.status,
                createdAt: o.createdAt,
                // vendor's slice of this order
                amount: Math.round((o.products || []).filter((p) => String(p.vendor) === String(vendorId))
                    .reduce((a, p) => a + (p.vendorEarning || 0), 0)),
            })),
        })
    } catch (error) {
        return catchError(error)
    }
}
