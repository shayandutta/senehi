import ProductModel from "@/models/Product.model"
import VendorModel from "@/models/Vendor.model"

// Attach vendor + per-line commission/earning to each cart line.
// items: [{ productId, variantId, name, qty, mrp, sellingPrice }]
export async function enrichOrderProducts(items) {
    const productIds = items.map(p => p.productId)
    const productDocs = await ProductModel.find({ _id: { $in: productIds } }).select('vendor').lean()
    const productVendor = {}
    productDocs.forEach(p => { productVendor[p._id.toString()] = p.vendor })

    const vendorIds = [...new Set(productDocs.map(p => p.vendor?.toString()).filter(Boolean))]
    const vendorDocs = await VendorModel.find({ _id: { $in: vendorIds } }).select('commissionRate').lean()
    const vendorRate = {}
    vendorDocs.forEach(v => { vendorRate[v._id.toString()] = v.commissionRate ?? 10 })

    return items.map(item => {
        const vendorId = productVendor[item.productId?.toString()] || null
        const rate = vendorId ? (vendorRate[vendorId.toString()] ?? 10) : 0
        const lineTotal = item.sellingPrice * item.qty
        const platformCommission = parseFloat(((lineTotal * rate) / 100).toFixed(2))
        const vendorEarning = parseFloat((lineTotal - platformCommission).toFixed(2))
        return { ...item, vendor: vendorId, platformCommission, vendorEarning }
    })
}
