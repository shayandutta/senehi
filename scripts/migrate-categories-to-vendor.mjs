/**
 * Categories are now vendor-owned. Backfill `vendor` on existing categories
 * and rebuild the unique indexes (global -> per-vendor).
 *
 *   node scripts/migrate-categories-to-vendor.mjs [vendor-email]
 *
 * With no arg, orphan categories are assigned to the vendor that owns the
 * most products referencing them; ties / no products -> the first vendor.
 */
import mongoose from 'mongoose'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const env = {}
readFileSync(join(__dirname, '..', '.env'), 'utf-8').split('\n').forEach(l => {
    const t = l.trim(); if (!t || t.startsWith('#')) return
    const i = t.indexOf('='); if (i < 0) return
    let v = t.slice(i + 1).trim(); if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1)
    env[t.slice(0, i).trim()] = v
})

const emailArg = (process.argv[2] || '').toLowerCase().trim()

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const db = mongoose.connection.db
const categories = db.collection('categories')
const products = db.collection('products')
const vendors = db.collection('vendors')
const users = db.collection('users')

// pick a fallback vendor
let fallbackVendorId = null
if (emailArg) {
    const u = await users.findOne({ email: emailArg })
    const v = u && await vendors.findOne({ user: u._id })
    if (!v) { console.error(`no vendor for ${emailArg}`); process.exit(1) }
    fallbackVendorId = v._id
} else {
    const v = await vendors.findOne({ deletedAt: null }, { sort: { createdAt: 1 } })
    if (!v) { console.error('no vendors exist — create one first'); process.exit(1) }
    fallbackVendorId = v._id
}
console.log('fallback vendor:', String(fallbackVendorId))

// 1. backfill vendor on categories that don't have one
const orphans = await categories.find({ vendor: { $exists: false } }).toArray()
console.log(`categories without vendor: ${orphans.length}`)

for (const cat of orphans) {
    // which vendor has the most products in this category?
    const agg = await products.aggregate([
        { $match: { category: cat._id, vendor: { $ne: null } } },
        { $group: { _id: '$vendor', n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 1 },
    ]).toArray()
    const owner = agg[0]?._id || fallbackVendorId
    await categories.updateOne({ _id: cat._id }, { $set: { vendor: owner } })
    console.log(`  ${cat.name} -> vendor ${String(owner)}`)
}

// 2. rebuild indexes
const existing = await categories.indexes()
for (const name of ['name_1', 'slug_1']) {
    if (existing.find(i => i.name === name)) {
        await categories.dropIndex(name)
        console.log(`dropped old global index ${name}`)
    }
}
await categories.createIndex({ vendor: 1, name: 1 }, { unique: true, partialFilterExpression: { deletedAt: null }, name: 'vendor_1_name_1' })
await categories.createIndex({ vendor: 1, slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null }, name: 'vendor_1_slug_1' })
console.log('created per-vendor unique indexes')

console.log('\nfinal category index list:')
;(await categories.indexes()).forEach(i => console.log(' ', JSON.stringify(i.key), i.unique ? 'UNIQUE' : '', i.partialFilterExpression ? JSON.stringify(i.partialFilterExpression) : ''))

await mongoose.disconnect()
console.log('done')
