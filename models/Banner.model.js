import mongoose from 'mongoose'

const bannerImageSchema = new mongoose.Schema({
    public_id: { type: String, default: '' },
    secure_url: { type: String, default: '' },
}, { _id: false })

const bannerSchema = new mongoose.Schema({
    slot: { type: Number, required: true, unique: true, min: 1, max: 3 },
    desktop: { type: bannerImageSchema, default: () => ({}) },
    mobile: { type: bannerImageSchema, default: () => ({}) },
}, { timestamps: true })

const BannerModel = mongoose.models.Banner || mongoose.model('Banner', bannerSchema, 'banners')
export default BannerModel
