/**
 * Media is vendor-owned now. Backfill `vendor` on existing media from the
 * product / variant that references each file. Orphan media (referenced by
 * nothing) -> the first vendor, or left null with a warning.
 *
 *   node scripts/migrate-media-to-vendor.mjs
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

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const db = mongoose.connection.db
const media = db.collection('medias')
const products = db.collection('products')
const variants = db.collection('productvariants')
const vendors = db.collection('vendors')

const firstVendor = await vendors.findOne({ deletedAt: null }, { sort: { createdAt: 1 } })

// media id -> owning vendor id
const owner = new Map()
for (const p of await products.find({ vendor: { $ne: null } }).project({ vendor: 1, media: 1 }).toArray()) {
    for (const m of (p.media || [])) owner.set(String(m), p.vendor)
}
for (const v of await variants.find({}).project({ product: 1, media: 1 }).toArray()) {
    const p = await products.findOne({ _id: v.product }, { projection: { vendor: 1 } })
    if (p?.vendor) for (const m of (v.media || [])) if (!owner.has(String(m))) owner.set(String(m), p.vendor)
}

const all = await media.find({ vendor: { $in: [null, undefined] } }).toArray()
console.log(`media without vendor: ${all.length}`)

let assigned = 0, orphaned = 0
for (const m of all) {
    const v = owner.get(String(m._id)) || firstVendor?._id || null
    if (!v) { orphaned++; continue }
    await media.updateOne({ _id: m._id }, { $set: { vendor: v } })
    if (owner.has(String(m._id))) assigned++; else orphaned++
}

console.log(`assigned from a product/variant: ${assigned}`)
console.log(`fell back to first vendor: ${all.length - assigned - orphaned}`)
if (orphaned) console.log(`left null (no vendor exists): ${orphaned}`)

await mongoose.disconnect()
console.log('done')
