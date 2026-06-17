import mongoose from 'mongoose'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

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

const categorySchema = new mongoose.Schema(
    { name: String, slug: String, deletedAt: { type: Date, default: null } },
    { timestamps: true }
)
const Category = mongoose.model('Category', categorySchema, 'categories')

const CATEGORIES = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai' },
    { name: 'Premium Handloom', slug: 'premium-handloom' },
    { name: 'Miniature Xorai', slug: 'miniature-xorai' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa' },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts' },
]

async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.')

    console.log('Clearing old categories...')
    await Category.deleteMany({})

    console.log('Inserting new categories...')
    const docs = await Category.insertMany(CATEGORIES)
    docs.forEach(c => console.log(`  ✓ ${c.name} (${c.slug})`))

    console.log(`\n✅ ${docs.length} categories seeded.`)
    await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
