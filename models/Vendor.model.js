import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    storeName: {
        type: String,
        required: true,
        trim: true
    },
    storeSlug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    storeDescription: {
        type: String,
        trim: true
    },
    logo: {
        url: { type: String, trim: true },
        public_id: { type: String, trim: true }
    },
    banner: {
        url: { type: String, trim: true },
        public_id: { type: String, trim: true }
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'suspended'],
        default: 'pending',
        index: true
    },
    rejectionReason: {
        type: String,
        trim: true
    },
    commissionRate: {
        type: Number,
        default: 10,
        min: 0,
        max: 100
    },
    bankDetails: {
        accountName: { type: String, trim: true },
        accountNumber: { type: String, trim: true },
        ifscCode: { type: String, trim: true },
        bankName: { type: String, trim: true },
        upiId: { type: String, trim: true }
    },
    contactEmail: {
        type: String,
        trim: true
    },
    contactPhone: {
        type: String,
        trim: true
    },
    address: {
        type: String,
        trim: true
    },
    deletedAt: {
        type: Date,
        default: null,
        index: true
    },
}, { timestamps: true })

vendorSchema.index({ status: 1, createdAt: -1 })

const VendorModel = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema, 'vendors')
export default VendorModel
