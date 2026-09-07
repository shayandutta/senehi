import { connectDB } from "@/lib/databaseConnection";
import { catchError, response } from "@/lib/helperFunction";
import MediaModel from "@/models/Media.model";
import OrderModel from "@/models/Order.model";
import ProductModel from "@/models/Product.model";
import ProductVariantModel from "@/models/ProductVariant.model";
import VendorModel from "@/models/Vendor.model";

export async function GET(request, { params }) {
    try {
        await connectDB()
        const getParams = await params
        const orderid = getParams.orderid

        if (!orderid) {
            return response(false, 404, 'Order not found.')
        }

        const orderData = await OrderModel.findOne({ order_id: orderid })
            .populate('products.productId', 'name slug')
            .populate({ path: 'products.variantId', populate: { path: 'media' } })
            .populate('products.vendor', 'storeName storeSlug')
            .lean()

        if (!orderData) {
            return response(false, 404, 'Order not found.')
        }

        // distinct list of vendors this order spans
        const seen = new Map()
        for (const p of orderData.products || []) {
            const v = p.vendor
            if (v && v._id && !seen.has(String(v._id))) {
                seen.set(String(v._id), { _id: String(v._id), storeName: v.storeName, storeSlug: v.storeSlug })
            }
        }
        orderData.vendors = [...seen.values()]

        return response(true, 200, 'Order found.', orderData)

    } catch (error) {
        return catchError(error)
    }
}