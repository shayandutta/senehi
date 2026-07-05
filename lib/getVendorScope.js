import VendorModel from "@/models/Vendor.model"

// Returns { vendorId } for vendor/admin roles, null for superadmin (sees all)
// Returns false if vendor profile missing or not approved
export async function getVendorScope(auth) {
    if (auth.role === 'superadmin') return null

    const vendor = await VendorModel.findOne({ user: auth.userId, deletedAt: null }).lean()
    if (!vendor) return false
    if (vendor.status !== 'approved') return false

    return { vendorId: vendor._id }
}
