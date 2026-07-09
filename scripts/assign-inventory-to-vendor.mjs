/**
 * Assign every product (and therefore its variants) to a vendor.
 *
 *   node scripts/assign-inventory-to-vendor.mjs <vendor-email>
 *
 * Categories have no owner field in this schema — they stay global.
 * Variants are scoped through their parent product, so no direct change.
 */
import mongoose from 'mongoose'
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
if (!email) { console.error('usage: node scripts/assign-inventory-to-vendor.mjs <vendor-email>'); process.exit(1) }

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const db = mongoose.connection.db

const user = await db.collection('users').findOne({ email })
if (!user) { console.error(`no user with email ${email}`); process.exit(1) }

const vendor = await db.collection('vendors').findOne({ user: user._id, deletedAt: null })
if (!vendor) { console.error(`user ${email} has no vendor profile — run make-vendor.mjs first`); process.exit(1) }

console.log(`target vendor: ${vendor.storeName} (${vendor._id})  status: ${vendor.status}`)

const products = await db.collection('products').find({ deletedAt: null }).toArray()
const productIds = products.map(p => p._id)

const res = await db.collection('products').updateMany(
    { deletedAt: null },
    { $set: { vendor: vendor._id } }
)
console.log(`products reassigned: ${res.modifiedCount} / ${products.length}`)

const variantCount = await db.collection('productvariants').countDocuments({ product: { $in: productIds }, deletedAt: null })
console.log(`variants now under this vendor (via parent product): ${variantCount}`)

const catCount = await db.collection('categories').countDocuments({ deletedAt: null })
console.log(`categories: ${catCount} — global, unchanged (no owner field in schema)`)

await mongoose.disconnect()
console.log('done')
