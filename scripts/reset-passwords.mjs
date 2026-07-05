import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envContent = readFileSync(join(__dirname, '..', '.env'), 'utf-8')
const env = {}
envContent.split('\n').forEach(line => {
    const t = line.trim()
    if (!t || t.startsWith('#')) return
    const eq = t.indexOf('=')
    if (eq === -1) return
    const k = t.substring(0, eq).trim()
    let v = t.substring(eq + 1).trim()
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1)
    env[k] = v
})

const MONGODB_URI = env.MONGODB_URI
const userSchema = new mongoose.Schema({ email: String, password: String, role: String }, { timestamps: true })
const User = mongoose.model('User', userSchema, 'users')

const USERS = [
    { email: 'superadmin@rhino.com', password: 'Super@1234' },
    { email: 'vendor1@rhino.com',    password: 'Vendor@1234' },
    { email: 'vendor2@rhino.com',    password: 'Vendor@1234' },
    { email: 'vendor3@rhino.com',    password: 'Vendor@1234' },
    { email: 'customer@rhino.com',   password: 'Customer@1234' },
]

async function reset() {
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
    console.log('Connected.\n')

    for (const u of USERS) {
        const hashed = await bcrypt.hash(u.password, 10)
        await User.updateOne({ email: u.email }, { $set: { password: hashed } })
        console.log(`✓  Reset: ${u.email}`)
    }

    console.log('\nAll passwords reset.')
    await mongoose.disconnect()
}

reset().catch(err => { console.error(err); process.exit(1) })
