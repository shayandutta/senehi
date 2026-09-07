import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        trim: true,
    },
    discountPercentage: {
        type: Number,
        required: true,
        trim: true,
    },
    minShoppingAmount: {
        type: Number,
        required: true,
        trim: true,
    },
    validity: {
        type: Date,
        required: true,
    },
    // at most one coupon may be flagged for display on the product page
    isDisplayed: {
        type: Boolean,
        default: false,
        index: true,
    },
    deletedAt: {
        type: Date,
        default: null,
        index: true
    },

}, { timestamps: true })

// unique code only among live rows, so a deleted coupon code can be reused
couponSchema.index({ code: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } })


const CouponModel = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema, 'coupons')
export default CouponModel