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

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const db = mongoose.connection.db

const products = await db.collection('products').find({ deletedAt: null }).toArray()
const vendors = await db.collection('vendors').find({}).toArray()
const users = await db.collection('users').find({ role: { $in: ['vendor', 'admin', 'superadmin'] } }).toArray()
const cats = await db.collection('categories').find({ deletedAt: null }).toArray()

const byVendor = {}
let noVendor = 0
for (const p of products) {
    const key = p.vendor ? String(p.vendor) : null
    if (!key) { noVendor++; continue }
    byVendor[key] = byVendor[key] || []
    byVendor[key].push(p.name)
}

console.log(`\nproducts: ${products.length} | categories: ${cats.length} | vendors: ${vendors.length}`)
console.log(`\nproducts with NO vendor (platform/admin owned): ${noVendor}`)

console.log('\n=== products grouped by vendor ===')
for (const [vid, names] of Object.entries(byVendor)) {
    const v = vendors.find(x => String(x._id) === vid)
    const u = v ? users.find(x => String(x._id) === String(v.user)) : null
    console.log(`\n${v ? v.storeName : '(vendor doc missing)'} — ${names.length} products`)
    console.log(`  vendorId: ${vid}`)
    console.log(`  storeSlug: ${v?.storeSlug}  status: ${v?.status}`)
    console.log(`  owner: ${u?.email || '?'} (${u?.name || '?'})`)
    console.log(`  items: ${names.join(', ')}`)
}

console.log('\n=== all vendors ===')
for (const v of vendors) {
    const u = users.find(x => String(x._id) === String(v.user))
    const count = (byVendor[String(v._id)] || []).length
    console.log(`  ${v.storeName} | ${v.storeSlug} | ${v.status} | ${u?.email} | products: ${count}`)
}

console.log('\n=== categories ===')
console.log('  ' + cats.map(c => c.name).join(', '))

await mongoose.disconnect()
