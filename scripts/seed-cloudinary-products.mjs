import mongoose from 'mongoose'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Parse .env manually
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
const CLOUD_NAME = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

if (!MONGODB_URI) { console.error('Missing MONGODB_URI'); process.exit(1) }
if (!CLOUD_NAME || !UPLOAD_PRESET) { console.error('Missing Cloudinary credentials'); process.exit(1) }

// Mongoose schemas
const categorySchema = new mongoose.Schema({ name: String, slug: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const mediaSchema = new mongoose.Schema({ asset_id: String, public_id: String, path: String, thumbnail_url: String, secure_url: String, alt: String, title: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const productSchema = new mongoose.Schema({ name: String, slug: String, category: mongoose.Schema.Types.ObjectId, mrp: Number, sellingPrice: Number, discountPercentage: Number, media: [mongoose.Schema.Types.ObjectId], description: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const variantSchema = new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, color: String, size: String, mrp: Number, sellingPrice: Number, discountPercentage: Number, sku: String, media: [mongoose.Schema.Types.ObjectId], deletedAt: { type: Date, default: null } }, { timestamps: true })

const Category = mongoose.model('Category', categorySchema, 'categories')
const Media = mongoose.model('Media', mediaSchema, 'medias')
const Product = mongoose.model('Product', productSchema, 'products')
const Variant = mongoose.model('ProductVariant', variantSchema, 'productvariants')

const ASSETS_ROOT = join(__dirname, '..', 'public', 'assets', 'senehi', 'products')

// Map: local directory name → category slug
const DIR_TO_SLUG = {
    ' budget gamusa': 'budget-gamusa',
    ' miniature xorai': 'miniature-xorai',
    'Premium handloom': 'premium-handloom',
    'uncovered xorai': 'uncovered-xorai',
}

// Product definitions — image filename maps to product data
const PRODUCTS = [
    // ── BUDGET GAMUSA ─────────────────────────────────────────────────────────
    {
        dir: ' budget gamusa',
        file: 'Light Phulam.jpeg',
        name: 'Light Phulam Gamusa',
        slug: 'light-phulam-gamusa',
        mrp: 650, sp: 449,
        sku: 'GAM-PHU-001',
        color: 'Red & White', size: 'Standard',
        desc: '<p>A delicately woven Phulam (floral) Gamusa with intricate floral motifs across the body. Handwoven by Assamese weavers using traditional techniques. Lightweight and elegant — perfect for gifting and ceremonial use.</p>',
    },
    {
        dir: ' budget gamusa',
        file: 'plain (uka).jpeg',
        name: 'Plain (Uka) Gamusa',
        slug: 'plain-uka-gamusa',
        mrp: 350, sp: 249,
        sku: 'GAM-UKA-001',
        color: 'Red & White', size: 'Standard',
        desc: '<p>The classic plain Uka Gamusa — simple, pure, and deeply rooted in Assamese tradition. Made from soft handwoven cotton with the iconic red border. Widely used in daily rituals, Bihu celebrations, and as a gesture of respect.</p>',
    },
    {
        dir: ' budget gamusa',
        file: 'simple border.jpeg',
        name: 'Simple Border Gamusa',
        slug: 'simple-border-gamusa',
        mrp: 450, sp: 299,
        sku: 'GAM-BOR-001',
        color: 'Red & White', size: 'Standard',
        desc: '<p>A traditional Gamusa with a clean, simple woven border. Soft cotton body with crisp red border detailing. Ideal for daily puja use, gifting to elders, and Bihu offerings. Authentically handwoven in Assam.</p>',
    },

    // ── MINIATURE XORAI ───────────────────────────────────────────────────────
    {
        dir: ' miniature xorai',
        file: 'miniature xorai.jpeg',
        name: 'Miniature Xorai',
        slug: 'miniature-xorai-decor',
        mrp: 750, sp: 549,
        sku: 'MXR-001',
        color: 'Gold', size: 'Mini',
        desc: '<p>A finely crafted miniature Xorai — a traditional Assamese ceremonial offering plate in bell metal. Perfect as a home décor accent, souvenir, or a thoughtful gift. Each piece is hand-finished by skilled artisans of Sarthebari.</p>',
    },

    // ── PREMIUM HANDLOOM ──────────────────────────────────────────────────────
    {
        dir: 'Premium handloom',
        file: 'Muga Silk (luxury).jpeg',
        name: 'Muga Silk Mekhela Chador (Luxury)',
        slug: 'muga-silk-luxury-mekhela-chador',
        mrp: 12000, sp: 9499,
        sku: 'HND-MUG-LUX-001',
        color: 'Natural Gold', size: 'Free Size',
        desc: '<p>Our finest Muga silk Mekhela Chador — handwoven in Sualkuchi with premium golden Muga thread. Muga silk is native to Assam and grows richer in sheen with every wash. An heirloom piece for weddings, festivals, and special occasions.</p>',
    },
    {
        dir: 'Premium handloom',
        file: 'Pat silk.jpeg',
        name: 'Pat Silk Mekhela Chador',
        slug: 'pat-silk-mekhela-chador',
        mrp: 8500, sp: 6999,
        sku: 'HND-PAT-001',
        color: 'Ivory White', size: 'Free Size',
        desc: '<p>Exquisite Pat silk Mekhela Chador handwoven on traditional pit looms. Pat silk is Assam\'s finest mulberry silk, prized for its smooth texture and vibrant colours. Rich traditional motifs woven into the border and anchal.</p>',
    },
    {
        dir: 'Premium handloom',
        file: 'eri silk.jpeg',
        name: 'Eri Silk Mekhela Chador',
        slug: 'eri-silk-mekhela-chador',
        mrp: 5500, sp: 4299,
        sku: 'HND-ERI-001',
        color: 'Cream', size: 'Free Size',
        desc: '<p>Soft and warm Eri silk Mekhela Chador — known as "Ahimsa silk" as the silkworm is not harmed during production. Eri silk is naturally warm in winter and breathable in summer. A sustainable, ethical luxury from Assam\'s weaving tradition.</p>',
    },
    {
        dir: 'Premium handloom',
        file: 'premium cotton phulam.jpeg',
        name: 'Premium Cotton Phulam Mekhela',
        slug: 'premium-cotton-phulam-mekhela',
        mrp: 3200, sp: 2499,
        sku: 'HND-COT-PHU-001',
        color: 'Multicolor', size: 'Free Size',
        desc: '<p>A beautifully crafted premium cotton Mekhela Chador with traditional Phulam (floral) motifs woven throughout. Comfortable for daily wear and casual occasions. Handwoven by skilled weavers of Sualkuchi using fine cotton yarn.</p>',
    },
    {
        dir: 'Premium handloom',
        file: 'ritual gamusa.jpeg',
        name: 'Ritual Gamusa (Premium)',
        slug: 'ritual-gamusa-premium',
        mrp: 1200, sp: 899,
        sku: 'HND-GAM-RIT-001',
        color: 'Red & White', size: 'Large',
        desc: '<p>A premium ceremonial Gamusa reserved for religious rituals and auspicious occasions. Wider than standard Gamusas with rich red border and traditional motifs. Used during Bihu, namghar ceremonies, and as a mark of highest respect.</p>',
    },

    // ── UNCOVERED XORAI ───────────────────────────────────────────────────────
    {
        dir: 'uncovered xorai',
        file: 'uncovered xorai.jpeg',
        name: 'Uncovered Xorai',
        slug: 'uncovered-xorai-traditional',
        mrp: 1800, sp: 1299,
        sku: 'XOR-UNC-001',
        color: 'Gold', size: 'Medium',
        desc: '<p>The traditional Assamese Xorai (Sorai) — a sacred offering plate crafted from bell metal by master artisans of Sarthebari. Used in Namghars, temples, and household puja rooms across Assam. Each piece reflects 500 years of unbroken bell metal craft tradition.</p>',
    },
]

async function uploadToCloudinary(filePath, publicId) {
    const fileData = readFileSync(filePath)
    const mimeType = filePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'
    const base64 = `data:${mimeType};base64,` + fileData.toString('base64')

    const formData = new FormData()
    formData.append('file', base64)
    formData.append('upload_preset', UPLOAD_PRESET)
    formData.append('public_id', publicId)

    const resp = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData,
    })
    const json = await resp.json()
    if (!resp.ok) throw new Error(json.error?.message || `HTTP ${resp.status}`)
    return json
}

function thumbnailUrl(publicId) {
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_400,h_400,c_fill,q_auto,f_auto/${publicId}`
}

async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.\n')

    // Build category map
    const cats = await Category.find({ deletedAt: null }).lean()
    const catMap = {}
    cats.forEach(c => { catMap[c.slug] = c._id })
    console.log('Categories:', Object.keys(catMap).join(', '), '\n')

    // Clear all existing products/media/variants
    console.log('Clearing existing products, media, variants...')
    await Promise.all([Media.deleteMany({}), Product.deleteMany({}), Variant.deleteMany({})])
    console.log('Cleared.\n')

    let count = 0
    for (const p of PRODUCTS) {
        const catSlug = DIR_TO_SLUG[p.dir]
        const catId = catMap[catSlug]
        if (!catId) {
            console.warn(`  ⚠ Category not found for dir "${p.dir}" → slug "${catSlug}"`)
            continue
        }

        const localPath = join(ASSETS_ROOT, p.dir, p.file)
        const cloudinaryPublicId = `senehi/products/${catSlug}/${p.slug}`

        console.log(`  ↑ Uploading [${catSlug}] ${p.name}...`)
        let uploadResult
        try {
            uploadResult = await uploadToCloudinary(localPath, cloudinaryPublicId)
        } catch (err) {
            console.error(`    ✗ Upload failed: ${err.message}`)
            continue
        }

        const thumb = thumbnailUrl(uploadResult.public_id)

        const [media] = await Media.insertMany([{
            asset_id: uploadResult.asset_id,
            public_id: uploadResult.public_id,
            path: uploadResult.public_id,
            thumbnail_url: thumb,
            secure_url: uploadResult.secure_url,
            alt: p.name,
            title: p.name,
        }])

        const disc = Math.round(((p.mrp - p.sp) / p.mrp) * 100)

        const product = await Product.create({
            name: p.name,
            slug: p.slug,
            category: catId,
            mrp: p.mrp,
            sellingPrice: p.sp,
            discountPercentage: disc,
            media: [media._id],
            description: p.desc,
        })

        await Variant.create({
            product: product._id,
            color: p.color,
            size: p.size,
            mrp: p.mrp,
            sellingPrice: p.sp,
            discountPercentage: disc,
            sku: p.sku,
            media: [media._id],
        })

        console.log(`    ✓ ${p.name} → ${uploadResult.secure_url}`)
        count++
    }

    console.log(`\n✅ ${count} products seeded with real Cloudinary media.`)
    await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
