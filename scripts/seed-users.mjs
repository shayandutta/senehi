import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Parse .env
const envContent = readFileSync(join(__dirname, '..', '.env'), 'utf-8')
const env = {}
envContent.split('\n').forEach(line => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) return
    const key = trimmed.substring(0, eqIdx).trim()
    let val = trimmed.substring(eqIdx + 1).trim()
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1)
    env[key] = val
})

const MONGODB_URI = env.MONGODB_URI
if (!MONGODB_URI) { console.error('MONGODB_URI not found'); process.exit(1) }

// Inline schemas (no hooks — we hash manually)
const userSchema = new mongoose.Schema({
    role: { type: String, enum: ['user', 'admin', 'vendor', 'superadmin'], default: 'user' },
    vendorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', default: null },
    name: String,
    email: { type: String, unique: true },
    password: String,
    authProvider: { type: String, default: 'local' },
    isEmailVerified: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null }
}, { timestamps: true })

const vendorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
    storeName: String,
    storeSlug: { type: String, unique: true, lowercase: true },
    storeDescription: String,
    status: { type: String, default: 'approved' },
    commissionRate: { type: Number, default: 10 },
    contactEmail: String,
    contactPhone: String,
    deletedAt: { type: Date, default: null }
}, { timestamps: true })

const User = mongoose.models.User || mongoose.model('User', userSchema, 'users')
const Vendor = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema, 'vendors')

const hash = (p) => bcrypt.hash(p, 10)

const SUPERADMIN = {
    email: 'superadmin@rhino.com',
    password: 'Super@1234',
    name: 'Super Admin',
    role: 'superadmin'
}

const VENDORS = [
    {
        email: 'vendor1@rhino.com',
        password: 'Vendor@1234',
        name: 'Arjun Sharma',
        storeName: 'Urban Threads',
        storeSlug: 'urban-threads',
        storeDescription: 'Premium urban streetwear for the modern wardrobe.',
        contactEmail: 'vendor1@rhino.com',
        contactPhone: '9876543210',
        commissionRate: 10
    },
    {
        email: 'vendor2@rhino.com',
        password: 'Vendor@1234',
        name: 'Priya Nair',
        storeName: 'Desi Weaves',
        storeSlug: 'desi-weaves',
        storeDescription: 'Handcrafted traditional Indian textiles and ethnic wear.',
        contactEmail: 'vendor2@rhino.com',
        contactPhone: '9876543211',
        commissionRate: 12
    },
    {
        email: 'vendor3@rhino.com',
        password: 'Vendor@1234',
        name: 'Rahul Mehta',
        storeName: 'SportZone',
        storeSlug: 'sport-zone',
        storeDescription: 'Performance sportswear and athleisure for every athlete.',
        contactEmail: 'vendor3@rhino.com',
        contactPhone: '9876543212',
        commissionRate: 8
    }
]

async function seed() {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB\n')

    // Superadmin
    const saExists = await User.findOne({ email: SUPERADMIN.email })
    if (saExists) {
        console.log(`⚠  Superadmin already exists: ${SUPERADMIN.email}`)
    } else {
        const saUser = await User.create({
            name: SUPERADMIN.name,
            email: SUPERADMIN.email,
            password: await hash(SUPERADMIN.password),
            role: 'superadmin',
            isEmailVerified: true
        })
        console.log(`✓  Superadmin created: ${saUser.email}`)
    }

    // Vendors
    for (const v of VENDORS) {
        const existing = await User.findOne({ email: v.email })
        if (existing) {
            console.log(`⚠  Vendor already exists: ${v.email}`)
            continue
        }

        const user = await User.create({
            name: v.name,
            email: v.email,
            password: await hash(v.password),
            role: 'vendor',
            isEmailVerified: true
        })

        const vendor = await Vendor.create({
            user: user._id,
            storeName: v.storeName,
            storeSlug: v.storeSlug,
            storeDescription: v.storeDescription,
            contactEmail: v.contactEmail,
            contactPhone: v.contactPhone,
            commissionRate: v.commissionRate,
            status: 'approved'
        })

        await User.findByIdAndUpdate(user._id, { vendorProfile: vendor._id })

        console.log(`✓  Vendor created: ${user.email} → store: ${vendor.storeSlug}`)
    }

    console.log('\n─────────────────────────────────────────')
    console.log('CREDENTIALS')
    console.log('─────────────────────────────────────────')
    console.log(`\nSUPERADMIN`)
    console.log(`  Email   : ${SUPERADMIN.email}`)
    console.log(`  Password: ${SUPERADMIN.password}`)
    console.log(`  Login → /auth/login → redirects to /superadmin/dashboard`)

    console.log(`\nVENDORS (all password: Vendor@1234)`)
    for (const v of VENDORS) {
        console.log(`\n  ${v.storeName}`)
        console.log(`    Email   : ${v.email}`)
        console.log(`    Store   : /store/${v.storeSlug}`)
        console.log(`    Panel   : /admin/dashboard`)
        console.log(`    Comm.   : ${v.commissionRate}%`)
    }
    console.log('\n─────────────────────────────────────────\n')

    await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
