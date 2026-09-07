import mongoose from 'mongoose'

const adImageSchema = new mongoose.Schema({
    public_id: { type: String, default: '' },
    secure_url: { type: String, default: '' },
}, { _id: false })

const adBannerSchema = new mongoose.Schema({
    // single-slot advertisement placement on the homepage (below "Steal the Deal")
    key: { type: String, required: true, unique: true, default: 'home_ad' },
    href: { type: String, default: '/shop' },
    desktop: { type: adImageSchema, default: () => ({}) },
    mobile: { type: adImageSchema, default: () => ({}) },
}, { timestamps: true })

const AdBannerModel = mongoose.models.AdBanner || mongoose.model('AdBanner', adBannerSchema, 'adbanners')
export default AdBannerModel
