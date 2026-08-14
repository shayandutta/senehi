import { isAuthenticated } from "@/lib/authentication"
import { connectDB } from "@/lib/databaseConnection"
import { catchError, response } from "@/lib/helperFunction"
import { zSchema } from "@/lib/zodSchema"
import { z } from "zod"
import AddressModel from "@/models/Address.model"

const addressSchema = zSchema.pick({
    fullName: true, phone: true, houseNo: true, area: true, landmark: true,
    city: true, state: true, pincode: true, label: true, lat: true, lng: true,
}).extend({
    country: z.string().trim().optional(),
})

export async function GET() {
    try {
        const auth = await isAuthenticated(['user', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const addresses = await AddressModel.find({ user: auth.userId, deletedAt: null })
            .sort({ isDefault: -1, updatedAt: -1 })
            .lean()

        return response(true, 200, 'Addresses.', addresses)
    } catch (error) {
        return catchError(error)
    }
}

export async function POST(request) {
    try {
        const auth = await isAuthenticated(['user', 'vendor', 'superadmin'])
        if (!auth.isAuth) return response(false, 403, 'Unauthorized.')

        await connectDB()
        const payload = await request.json()
        const validate = addressSchema.safeParse(payload)
        if (!validate.success) {
            return response(false, 400, 'Invalid or missing fields.', validate.error)
        }
        const d = validate.data

        const count = await AddressModel.countDocuments({ user: auth.userId, deletedAt: null })
        const makeDefault = count === 0 || payload.isDefault === true

        if (makeDefault) {
            await AddressModel.updateMany({ user: auth.userId, deletedAt: null }, { $set: { isDefault: false } })
        }

        const address = await AddressModel.create({
            user: auth.userId,
            name: d.fullName,
            phone: d.phone,
            houseNo: d.houseNo,
            area: d.area,
            landmark: d.landmark,
            city: d.city,
            state: d.state,
            pincode: d.pincode,
            country: d.country || 'India',
            lat: d.lat ?? null,
            lng: d.lng ?? null,
            label: d.label || 'Home',
            isDefault: makeDefault,
        })

        return response(true, 200, 'Address saved.', address)
    } catch (error) {
        return catchError(error)
    }
}
