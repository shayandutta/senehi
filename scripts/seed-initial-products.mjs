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

const categorySchema = new mongoose.Schema({ name: String, slug: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const mediaSchema = new mongoose.Schema({ asset_id: String, public_id: String, path: String, thumbnail_url: String, secure_url: String, alt: String, title: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const productSchema = new mongoose.Schema({ name: String, slug: String, category: mongoose.Schema.Types.ObjectId, mrp: Number, sellingPrice: Number, discountPercentage: Number, media: [mongoose.Schema.Types.ObjectId], description: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const variantSchema = new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, color: String, size: String, mrp: Number, sellingPrice: Number, discountPercentage: Number, sku: String, media: [mongoose.Schema.Types.ObjectId], deletedAt: { type: Date, default: null } }, { timestamps: true })

const Category = mongoose.model('Category', categorySchema, 'categories')
const Media = mongoose.model('Media', mediaSchema, 'medias')
const Product = mongoose.model('Product', productSchema, 'products')
const Variant = mongoose.model('ProductVariant', variantSchema, 'productvariants')

// One seed product per top 4 categories
const PRODUCTS = [
    {
        cat: 'uncovered-xorai',
        name: 'Traditional Uncovered Xorai',
        slug: 'traditional-uncovered-xorai',
        mrp: 1800, sp: 1299,
        sku: 'XOR001',
        color: 'Gold', size: 'Medium',
        img: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=800&fit=crop&q=80',
        thumb: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=200&fit=crop&q=80',
        desc: '<p>A beautifully handcrafted traditional Assamese Xorai (Sorai) made by skilled bell metal artisans. Used in religious ceremonies and as a ceremonial offering tray. Each piece is unique and reflects the rich heritage of Assam.</p>',
    },
    {
        cat: 'premium-handloom',
        name: 'Assam Muga Silk Mekhela Chador',
        slug: 'assam-muga-silk-mekhela-chador',
        mrp: 8500, sp: 6999,
        sku: 'HND001',
        color: 'Natural Gold', size: 'Free Size',
        img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&h=800&fit=crop&q=80',
        thumb: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=200&h=200&fit=crop&q=80',
        desc: '<p>Premium Assam Muga silk Mekhela Chador handwoven on traditional looms. Muga silk is native to Assam and known for its natural golden sheen that only gets richer over time. A timeless heirloom piece.</p>',
    },
    {
        cat: 'budget-gamusa',
        name: 'Traditional Assam Gamusa',
        slug: 'traditional-assam-gamusa',
        mrp: 450, sp: 299,
        sku: 'GAM001',
        color: 'Red & White', size: 'Standard',
        img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=600&h=800&fit=crop&q=80',
        thumb: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=200&h=200&fit=crop&q=80',
        desc: '<p>The iconic Assamese Gamusa — a hand-woven cotton cloth with traditional red border patterns. An essential part of Assamese culture, used in ceremonies, as a gift of respect, and during Bihu celebrations.</p>',
    },
    {
        cat: 'bell-metal-crafts',
        name: 'Handcrafted Bell Metal Bowl Set',
        slug: 'handcrafted-bell-metal-bowl-set',
        mrp: 2200, sp: 1599,
        sku: 'BEL001',
        color: 'Bronze', size: 'Set of 2',
        img: 'https://images.unsplash.com/photo-1609862400820-a9cf1eeafc81?w=600&h=800&fit=crop&q=80',
        thumb: 'https://images.unsplash.com/photo-1609862400820-a9cf1eeafc81?w=200&h=200&fit=crop&q=80',
        desc: '<p>Exquisite bell metal bowl set handcrafted by master artisans of Sarthebari, Assam. Bell metal (Kansa) craft is a 500-year-old tradition of Assam. Perfect for daily use or as a decorative collectible.</p>',
    },
]

async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.')

    // Fetch category map
    const cats = await Category.find({ deletedAt: null }).lean()
    const catMap = {}
    cats.forEach(c => { catMap[c.slug] = c._id })
    console.log('Categories found:', Object.keys(catMap))

    for (const p of PRODUCTS) {
        const catId = catMap[p.cat]
        if (!catId) { console.warn(`  ⚠ Category not found: ${p.cat}`); continue }

        // Remove existing product with same slug
        const existing = await Product.findOne({ slug: p.slug })
        if (existing) {
            await Media.deleteMany({ _id: { $in: existing.media } })
            await Variant.deleteMany({ product: existing._id })
            await Product.deleteOne({ _id: existing._id })
        }

        const [media] = await Media.insertMany([{
            asset_id: `seed_${p.sku}`,
            public_id: `products/${p.slug}`,
            path: `products/${p.slug}`,
            thumbnail_url: p.thumb,
            secure_url: p.img,
            alt: p.name,
            title: p.name,
        }])

        const disc = Math.round(((p.mrp - p.sp) / p.mrp) * 100)
        const product = await Product.create({
            name: p.name, slug: p.slug,
            category: catId,
            mrp: p.mrp, sellingPrice: p.sp, discountPercentage: disc,
            media: [media._id],
            description: p.desc,
        })

        await Variant.create({
            product: product._id,
            color: p.color, size: p.size,
            mrp: p.mrp, sellingPrice: p.sp, discountPercentage: disc,
            sku: p.sku, media: [media._id],
        })

        console.log(`  ✓ ${p.name} → ${p.cat}`)
    }

    console.log('\n✅ 4 products seeded.')
    await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
