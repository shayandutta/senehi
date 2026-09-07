import mongoose from "mongoose"

// simple key/value store for platform settings the superadmin manages
// from the dashboard (things that can't be baked into env vars)
const settingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: mongoose.Schema.Types.Mixed, default: null },
}, { timestamps: true })

const SettingModel = mongoose.models.Setting || mongoose.model('Setting', settingSchema, 'settings')
export default SettingModel

export const SETTING_KEYS = {
    RAZORPAY_WEBHOOK_SECRET: 'razorpay_webhook_secret',
}
