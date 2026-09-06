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

    deletedAt: {
        type: Date,
        default: null,
        index: true
    },

}, { timestamps: true })

// unique only among live (non-soft-deleted) rows, so a deleted
// name/slug can be reused
categorySchema.index({ name: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } })
categorySchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } })


const CategoryModel = mongoose.models.Category || mongoose.model('Category', categorySchema, 'categories')
export default CategoryModel