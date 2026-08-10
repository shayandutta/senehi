import mongoose from "mongoose"

const addressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },

    houseNo: { type: String, required: true, trim: true },   // flat / house / building
    area: { type: String, required: true, trim: true },      // area / street / locality
    landmark: { type: String, required: true, trim: true },

    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },

    lat: { type: Number, default: null },
    lng: { type: Number, default: null },

    label: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
    isDefault: { type: Boolean, default: false },

    deletedAt: { type: Date, default: null, index: true },
}, { timestamps: true })

addressSchema.index({ user: 1, deletedAt: 1 })

const AddressModel = mongoose.models.Address || mongoose.model('Address', addressSchema, 'addresses')
export default AddressModel
