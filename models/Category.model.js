import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    slug: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true,
        index: true,
    },

    deletedAt: {
        type: Date,
        default: null,
        index: true
    },

}, { timestamps: true })

// unique per vendor, among live (non-soft-deleted) rows
categorySchema.index({ vendor: 1, name: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } })
categorySchema.index({ vendor: 1, slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } })


const CategoryModel = mongoose.models.Category || mongoose.model('Category', categorySchema, 'categories')
export default CategoryModel
