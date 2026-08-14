import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { zSchema } from "@/lib/zodSchema"
import { z } from "zod"
import { isValidObjectId } from "mongoose"
import AddressModel from "@/models/Address.model"

const editSchema = zSchema.pick({
    fullName: true, phone: true, houseNo: true, area: true, landmark: true,
    city: true, state: true, pincode: true, label: true, lat: true, lng: true,
}).extend({ country: z.string().trim().optional() }).partial()

async function owned(id, userId) {
    if (!isValidObjectId(id)) return null
    return AddressModel.findOne({ _id: id, user: userId, deletedAt: null })
}

export async function PUT(request, { params }) {
    try {
        const auth = await isAuthenticated(['user', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { id } = await params
        const address = await owned(id, auth.userId)
        if (!address) return response(false, 404, 'Address not found.')

        const payload = await request.json()

        // set-default only request
        if (payload.setDefault === true) {
            await AddressModel.updateMany({ user: auth.userId, deletedAt: null }, { $set: { isDefault: false } })
            address.isDefault = true
            await address.save()
            return response(true, 200, 'Default address updated.', address)
        }

        const validate = editSchema.safeParse(payload)
        if (!validate.success) return response(false, 400, 'Invalid or missing fields.', validate.error)
        const d = validate.data

        if (d.fullName !== undefined) address.name = d.fullName
        for (const f of ['phone', 'houseNo', 'area', 'landmark', 'city', 'state', 'pincode', 'country', 'label']) {
            if (d[f] !== undefined) address[f] = d[f]
        }
        if (d.lat !== undefined) address.lat = d.lat
        if (d.lng !== undefined) address.lng = d.lng

        await address.save()
        return response(true, 200, 'Address updated.', address)
    } catch (error) {
        return catchError(error)
    }
}

export async function DELETE(request, { params }) {
    try {
        const auth = await isAuthenticated(['user', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const { id } = await params
        const address = await owned(id, auth.userId)
        if (!address) return response(false, 404, 'Address not found.')

        address.deletedAt = new Date()
        await address.save()

        // promote another address to default if we removed the default one
        if (address.isDefault) {
            const next = await AddressModel.findOne({ user: auth.userId, deletedAt: null }).sort({ updatedAt: -1 })
            if (next) { next.isDefault = true; await next.save() }
        }

        return response(true, 200, 'Address removed.')
    } catch (error) {
        return catchError(error)
    }
}
