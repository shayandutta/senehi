import mongoose from "mongoose";

const payoutSchema = new mongoose.Schema({
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true,
        index: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'processing', 'paid', 'rejected'],
        default: 'pending',
        index: true
    },
    adminNote: {
        type: String,
        trim: true
    },
    transactionId: {
        type: String,
        trim: true
    },
    bankSnapshot: {
        accountName: String,
        accountNumber: String,
        ifscCode: String,
        bankName: String,
        upiId: String
    },
    processedAt: {
        type: Date,
        default: null
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true })

payoutSchema.index({ vendor: 1, status: 1 })
payoutSchema.index({ createdAt: -1 })

const PayoutModel = mongoose.models.Payout || mongoose.model('Payout', payoutSchema, 'payouts')
export default PayoutModel
