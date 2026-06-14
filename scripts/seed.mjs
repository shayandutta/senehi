import mongoose from 'mongoose'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Parse .env manually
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

// ─── Inline Schemas ───────────────────────────────────────────────────────────
const categorySchema = new mongoose.Schema({ name: String, slug: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const mediaSchema = new mongoose.Schema({ asset_id: String, public_id: String, path: String, thumbnail_url: String, secure_url: String, alt: String, title: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const productSchema = new mongoose.Schema({ name: String, slug: String, category: mongoose.Schema.Types.ObjectId, mrp: Number, sellingPrice: Number, discountPercentage: Number, media: [mongoose.Schema.Types.ObjectId], description: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const variantSchema = new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, color: String, size: String, mrp: Number, sellingPrice: Number, discountPercentage: Number, sku: String, media: [mongoose.Schema.Types.ObjectId], deletedAt: { type: Date, default: null } }, { timestamps: true })

const Category = mongoose.model('Category', categorySchema, 'categories')
const Media = mongoose.model('Media', mediaSchema, 'medias')
const Product = mongoose.model('Product', productSchema, 'products')
const Variant = mongoose.model('ProductVariant', variantSchema, 'productvariants')

// ─── Image Pool ───────────────────────────────────────────────────────────────
const imgUrl = (slug) => `https://picsum.photos/seed/${slug}/600/800.jpg`
const thumbUrl = (slug) => `https://picsum.photos/seed/${slug}/200/200.jpg`

// ─── Seed Data ────────────────────────────────────────────────────────────────
const CATEGORIES = [
    { name: 'Saree', slug: 'saree' },
    { name: 'Lehenga', slug: 'lehenga' },
    { name: 'Gown', slug: 'gown' },
    { name: 'Salwar Suit', slug: 'salwar-suit' },
    { name: 'Kurties', slug: 'kurties' },
    { name: 'Plazzo', slug: 'plazzo' },
]

const PRODUCTS_DATA = [
    // Saree
    { name: 'Banarasi Pure Silk Saree', slug: 'banarasi-pure-silk-saree', cat: 'saree', mrp: 12000, sp: 8499, img: 0, color: 'Maroon', size: 'Free Size', sku: 'SAR001', desc: '<p>Exquisite Banarasi pure silk saree with intricate zari work and golden border. Handwoven by master artisans of Varanasi. Perfect for weddings and festive occasions. Includes matching blouse piece.</p>' },
    { name: 'Kanjivaram Wedding Saree', slug: 'kanjivaram-wedding-saree', cat: 'saree', mrp: 18000, sp: 13999, img: 1, color: 'Green', size: 'Free Size', sku: 'SAR002', desc: '<p>Authentic Kanjivaram pure silk saree with traditional temple border and rich pallu. Each saree is individually handwoven with premium silk threads and pure zari. A timeless heritage piece.</p>' },
    { name: 'Chiffon Embroidered Saree', slug: 'chiffon-embroidered-saree', cat: 'saree', mrp: 4500, sp: 2999, img: 2, color: 'Blue', size: 'Free Size', sku: 'SAR003', desc: '<p>Lightweight chiffon saree with delicate floral embroidery throughout. Ideal for parties, functions and casual wear. Easy to drape and maintain. Comes with embroidered blouse piece.</p>' },
    { name: 'Georgette Printed Saree', slug: 'georgette-printed-saree', cat: 'saree', mrp: 3500, sp: 2199, img: 3, color: 'Royal Blue', size: 'Free Size', sku: 'SAR004', desc: '<p>Glamorous royal blue georgette saree with sequin and thread embroidery on pallu and border. The flowing fabric and modern design make it perfect for parties, receptions and evening events.</p>' },
    // Lehenga
    { name: 'Bridal Lehenga Choli Set', slug: 'bridal-lehenga-choli-set', cat: 'lehenga', mrp: 28000, sp: 19999, img: 4, color: 'Red', size: 'M', sku: 'LEH001', desc: '<p>Opulent bridal lehenga in rich red velvet with intricate gold zari embroidery. Features a heavily embellished choli and net dupatta with sequin border. The ultimate bridal ensemble for your special day.</p>' },
    { name: 'Mirror Work Lehenga Set', slug: 'mirror-work-lehenga-set', cat: 'lehenga', mrp: 9500, sp: 6999, img: 5, color: 'Emerald Green', size: 'L', sku: 'LEH002', desc: '<p>Vibrant emerald green lehenga with traditional mirror work and colorful thread embroidery. Features full flare skirt with matching blouse and dupatta. Perfect for Navratri and festive celebrations.</p>' },
    { name: 'Silk Lehenga with Dupatta', slug: 'silk-lehenga-with-dupatta', cat: 'lehenga', mrp: 14000, sp: 9999, img: 6, color: 'Pink', size: 'S', sku: 'LEH003', desc: '<p>Graceful pure silk lehenga in blush pink with zari border and subtle embroidery. Includes matching silk blouse and sheer dupatta with embroidered edges. Ideal for sangeet, mehndi and reception ceremonies.</p>' },
    { name: 'Net Embroidered Party Lehenga', slug: 'net-embroidered-party-lehenga', cat: 'lehenga', mrp: 10000, sp: 6999, img: 7, color: 'Black', size: 'S', sku: 'LEH004', desc: '<p>Edgy black net lehenga with heavy gold embroidery and sequin work throughout. Features a heavily embellished blouse and sheer dupatta. The perfect blend of contemporary style and traditional craftsmanship.</p>' },
    // Gown
    { name: 'Embroidered Floor Length Gown', slug: 'embroidered-floor-length-gown', cat: 'gown', mrp: 8500, sp: 5999, img: 8, color: 'Teal', size: 'M', sku: 'GOW001', desc: '<p>Stunning teal floor-length gown with gold thread embroidery and pearl detailing. Flared silhouette with fitted bodice. Makes a stunning statement at parties and evening events.</p>' },
    { name: 'Georgette Evening Gown', slug: 'georgette-evening-gown', cat: 'gown', mrp: 6000, sp: 3999, img: 9, color: 'Navy Blue', size: 'L', sku: 'GOW002', desc: '<p>Elegant georgette evening gown with minimal yet sophisticated embroidery. Features a floor-length silhouette with fitted waist. Ideal for formal events and cocktail parties.</p>' },
    { name: 'Designer Party Gown', slug: 'designer-party-gown', cat: 'gown', mrp: 7000, sp: 4999, img: 10, color: 'Lavender', size: 'S', sku: 'GOW003', desc: '<p>Contemporary designer party gown in soft lavender georgette. Features contrast embroidery and flowing silhouette. Elegant fusion of modern cuts with traditional embellishments.</p>' },
    // Salwar Suit
    { name: 'Heavy Embroidered Salwar Suit', slug: 'heavy-embroidered-salwar-suit', cat: 'salwar-suit', mrp: 8500, sp: 5999, img: 11, color: 'Wine Red', size: 'M', sku: 'SAL001', desc: '<p>Stunning heavy embroidered salwar suit with intricate thread work and mirror embellishments. Comes with matching salwar and dupatta. Perfect for festive occasions and weddings.</p>' },
    { name: 'Georgette Silk Salwar Suit', slug: 'georgette-silk-salwar-suit', cat: 'salwar-suit', mrp: 6000, sp: 3999, img: 12, color: 'Peach', size: 'L', sku: 'SAL002', desc: '<p>Elegant georgette silk salwar suit with minimal yet sophisticated embroidery. Features a long kurta with fitted salwar. Includes printed dupatta. Ideal for formal events.</p>' },
    { name: 'Printed Floral Salwar Suit', slug: 'printed-floral-salwar-suit', cat: 'salwar-suit', mrp: 3500, sp: 2299, img: 13, color: 'Peach', size: 'S', sku: 'SAL003', desc: '<p>Vibrant floral printed salwar suit in soft peach tones. Features digital print design with contrast border. Lightweight fabric perfect for summer functions and casual wear.</p>' },
    // Kurties
    { name: 'Cotton Printed Kurti', slug: 'cotton-printed-kurti', cat: 'kurties', mrp: 2800, sp: 1899, img: 14, color: 'Yellow', size: 'M', sku: 'KUR001', desc: '<p>Comfortable pure cotton kurti with vibrant block print design. Features A-line silhouette. Perfect for daily wear, festivals and casual outings.</p>' },
    { name: 'Silk Blend Long Kurti', slug: 'silk-blend-long-kurti', cat: 'kurties', mrp: 5500, sp: 3499, img: 15, color: 'Navy', size: 'L', sku: 'KUR002', desc: '<p>Premium silk blend straight kurti with subtle embroidery at neckline and hem. Elegant and comfortable for office wear or evening events.</p>' },
    { name: 'Embroidered Lawn Kurti', slug: 'embroidered-lawn-kurti', cat: 'kurties', mrp: 3200, sp: 2199, img: 16, color: 'Sky Blue', size: 'S', sku: 'KUR003', desc: '<p>Soft lawn fabric kurti with delicate floral embroidery. Breathable fabric ideal for summer events, Eid and casual occasions.</p>' },
    { name: 'Festive Embellished Kurti', slug: 'festive-embellished-kurti', cat: 'kurties', mrp: 4000, sp: 2799, img: 17, color: 'Green', size: 'M', sku: 'KUR004', desc: '<p>Festive green kurti with heavy sequin and thread embroidery on yoke and hem. Perfect for all festive occasions year-round.</p>' },
    // Plazzo
    { name: 'Silk Palazzo Set', slug: 'silk-palazzo-set', cat: 'plazzo', mrp: 5500, sp: 3499, img: 18, color: 'Navy', size: 'L', sku: 'PLA001', desc: '<p>Premium silk blend kurti paired with wide leg palazzo pants. Features subtle embroidery at neckline and hem. Elegant and comfortable for office wear or evening events.</p>' },
    { name: 'Cotton Palazzo Set', slug: 'cotton-palazzo-set', cat: 'plazzo', mrp: 2800, sp: 1899, img: 19, color: 'Yellow', size: 'M', sku: 'PLA002', desc: '<p>Comfortable pure cotton kurti paired with printed palazzo. Vibrant block print design. Perfect for daily wear, festivals and casual outings.</p>' },
    { name: 'Designer Palazzo Suit', slug: 'designer-palazzo-suit', cat: 'plazzo', mrp: 7000, sp: 4999, img: 20, color: 'Lavender', size: 'M', sku: 'PLA003', desc: '<p>Contemporary palazzo suit set in soft lavender georgette. Features a long kurti with contrast embroidery, wide-leg palazzo and sheer dupatta. Elegant fusion of modern cuts with traditional embellishments.</p>' },
    { name: 'Embroidered Palazzo Set', slug: 'embroidered-palazzo-set', cat: 'plazzo', mrp: 6000, sp: 4199, img: 21, color: 'Silver', size: 'M', sku: 'PLA004', desc: '<p>Show-stopping embroidered palazzo set with all-over shimmer and modern silhouette. Features a knee-length kurti with wide-leg palazzo and embroidered dupatta.</p>' },
]

async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.')

    console.log('Clearing old data...')
    await Promise.all([
        Category.deleteMany({}),
        Media.deleteMany({}),
        Product.deleteMany({}),
        Variant.deleteMany({}),
    ])
    console.log('Cleared.')

    console.log('Inserting categories...')
    const catDocs = await Category.insertMany(CATEGORIES)
    const catMap = {}
    catDocs.forEach(c => { catMap[c.slug] = c._id })
    console.log(`Inserted ${catDocs.length} categories.`)

    console.log('Inserting products, media, variants...')
    for (const p of PRODUCTS_DATA) {
        const [media] = await Media.insertMany([{
            asset_id: `seed_${p.sku}`,
            public_id: `products/${p.slug}`,
            path: `products/${p.slug}`,
            thumbnail_url: thumbUrl(p.slug),
            secure_url: imgUrl(p.slug),
            alt: p.name,
            title: p.name,
        }])

        const disc = Math.round(((p.mrp - p.sp) / p.mrp) * 100)
        const product = await Product.create({
            name: p.name,
            slug: p.slug,
            category: catMap[p.cat],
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

        console.log(`  ✓ ${p.name}`)
    }

    console.log('\n✅ Seed complete!')
    console.log(`   Categories: ${catDocs.length}`)
    console.log(`   Products:   ${PRODUCTS_DATA.length}`)

    await mongoose.disconnect()
}

seed().catch(err => {
    console.error(err)
    process.exit(1)
})
