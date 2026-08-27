/**
 * Set a user's role.  node scripts/set-role.mjs <email> <role>
 * role: user | vendor | superadmin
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

const email = (process.argv[2] || '').trim()
const role = (process.argv[3] || '').trim()
if (!email || !['user', 'vendor', 'superadmin'].includes(role)) {
    console.error('usage: node scripts/set-role.mjs <email> <user|vendor|superadmin>')
    process.exit(1)
}

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const users = mongoose.connection.db.collection('users')

const before = await users.findOne({ email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } })
if (!before) { console.error(`no user with email ${email}`); process.exit(1) }

await users.updateOne({ _id: before._id }, { $set: { role } })
console.log(`${before.email}: ${before.role} -> ${role}`)

await mongoose.disconnect()
console.log('done — user must log out and back in for the new role to take effect')
