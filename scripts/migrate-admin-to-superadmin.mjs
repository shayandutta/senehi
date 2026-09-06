/**
 * One-off: the `admin` role is removed — promote every admin to superadmin.
 *   node scripts/migrate-admin-to-superadmin.mjs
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

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const users = mongoose.connection.db.collection('users')

const before = await users.countDocuments({ role: 'admin' })
console.log(`users with role "admin": ${before}`)

if (before > 0) {
    const r = await users.updateMany({ role: 'admin' }, { $set: { role: 'superadmin' } })
    console.log(`promoted to superadmin: ${r.modifiedCount}`)
}

const counts = await users.aggregate([{ $group: { _id: '$role', n: { $sum: 1 } } }]).toArray()
console.log('role counts now:', counts.map(c => `${c._id}:${c.n}`).join('  '))

await mongoose.disconnect()
console.log('done')
