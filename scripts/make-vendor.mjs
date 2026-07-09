/**
 * Promote a user to an approved vendor (creates the user if missing).
 *
 *   node scripts/make-vendor.mjs <email> [storeName]
 */
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const env = {}
readFileSync(join(__dirname, '..', '.env'), 'utf-8').split('\n').forEach(line => {
    const t = line.trim()
    if (!t || t.startsWith('#')) return
    const eq = t.indexOf('=')
    if (eq === -1) return
    let v = t.slice(eq + 1).trim()
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1)
    env[t.slice(0, eq).trim()] = v
})

const email = (process.argv[2] || '').toLowerCase().trim()
if (!email) { console.error('usage: node scripts/make-vendor.mjs <email> [storeName]'); process.exit(1) }
const DEFAULT_PASSWORD = 'Vendor@1234'

const ObjectId = mongoose.Schema.Types.ObjectId
const userSchema = new mongoose.Schema({
    role: String, vendorProfile: { type: ObjectId, default: null },
    name: String, email: { type: String, unique: true }, password: { type: String, select: false },
    authProvider: { type: String, default: 'local' },
    avatar: { url: String, public_id: String },
    isEmailVerified: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
}, { timestamps: true })
const vendorSchema = new mongoose.Schema({
    user: { type: ObjectId, unique: true }, storeName: String,
    storeSlug: { type: String, unique: true, lowercase: true },
    storeDescription: String, status: { type: String, default: 'pending' },
    commissionRate: { type: Number, default: 10 },
    contactEmail: String, contactPhone: String, deletedAt: { type: Date, default: null },
}, { timestamps: true })

const User = mongoose.models.User || mongoose.model('User', userSchema, 'users')
const Vendor = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema, 'vendors')

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function run() {
    await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })

    let user = await User.findOne({ email })
    if (!user) {
        user = await User.create({
            name: email.split('@')[0],
            email,
            password: await bcrypt.hash(DEFAULT_PASSWORD, 10),
            role: 'vendor',
            authProvider: 'local',
            isEmailVerified: true,
        })
        console.log(`created user ${email} (password: ${DEFAULT_PASSWORD})`)
    } else {
        user.role = 'vendor'
        await user.save()
        console.log(`user ${email} exists — role set to vendor`)
    }

    const storeName = process.argv[3] || `${user.name}'s Store`
    let storeSlug = slugify(storeName) || `store-${user._id.toString().slice(-6)}`

    let vendor = await Vendor.findOne({ user: user._id })
    if (vendor) {
        vendor.status = 'approved'
        vendor.deletedAt = null
        await vendor.save()
        console.log(`vendor profile exists — status set to approved (${vendor.storeSlug})`)
    } else {
        // ensure slug is unique
        while (await Vendor.findOne({ storeSlug })) storeSlug = `${storeSlug}-${Math.floor(Math.random() * 1000)}`
        vendor = await Vendor.create({
            user: user._id,
            storeName,
            storeSlug,
            storeDescription: 'Handloom and traditional Assamese crafts.',
            status: 'approved',
            commissionRate: 10,
            contactEmail: email,
        })
        console.log(`created vendor profile: ${storeName} → /${storeSlug} (approved)`)
    }

    user.vendorProfile = vendor._id
    await user.save()

    console.log('\ndone. login:', email, user.authProvider === 'google' ? '(via Google)' : `/ ${DEFAULT_PASSWORD} (if newly created)`)
    await mongoose.disconnect()
}

run().catch(e => { console.error(e); process.exit(1) })
