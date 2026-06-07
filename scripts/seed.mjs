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
// Picsum photos — always load, consistent per seed string
const imgUrl = (slug) => `https://picsum.photos/seed/${slug}/600/800.jpg`
const thumbUrl = (slug) => `https://picsum.photos/seed/${slug}/200/200.jpg`

// ─── Seed Data ────────────────────────────────────────────────────────────────
const CATEGORIES = [
    { name: 'Sarees', slug: 'sarees' },
    { name: 'Anarkali Suits', slug: 'anarkali-suits' },
    { name: 'Kurta Sets', slug: 'kurta-sets' },
    { name: 'Lehengas', slug: 'lehengas' },
    { name: 'Bridal Sarees', slug: 'bridal-sarees' },
    { name: 'Designer Suits', slug: 'designer-suits' },
    { name: 'Festive Wear', slug: 'festive-wear' },
    { name: 'Party Wear', slug: 'party-wear' },
]

const PRODUCTS_DATA = [
    // Sarees
    { name: 'Banarasi Pure Silk Saree', slug: 'banarasi-pure-silk-saree', cat: 'sarees', mrp: 12000, sp: 8499, img: 0, color: 'Maroon', size: 'Free Size', sku: 'SAR001', desc: '<p>Exquisite Banarasi pure silk saree with intricate zari work and golden border. Handwoven by master artisans of Varanasi. Perfect for weddings and festive occasions. Includes matching blouse piece.</p>' },
    { name: 'Kanjivaram Wedding Saree', slug: 'kanjivaram-wedding-saree', cat: 'sarees', mrp: 18000, sp: 13999, img: 1, color: 'Green', size: 'Free Size', sku: 'SAR002', desc: '<p>Authentic Kanjivaram pure silk saree with traditional temple border and rich pallu. Each saree is individually handwoven with premium silk threads and pure zari. A timeless heritage piece.</p>' },
    { name: 'Chiffon Embroidered Saree', slug: 'chiffon-embroidered-saree', cat: 'sarees', mrp: 4500, sp: 2999, img: 2, color: 'Blue', size: 'Free Size', sku: 'SAR003', desc: '<p>Lightweight chiffon saree with delicate floral embroidery throughout. Ideal for parties, functions and casual wear. Easy to drape and maintain. Comes with embroidered blouse piece.</p>' },
    // Anarkali Suits
    { name: 'Heavy Embroidered Anarkali Set', slug: 'heavy-embroidered-anarkali-set', cat: 'anarkali-suits', mrp: 8500, sp: 5999, img: 3, color: 'Wine Red', size: 'M', sku: 'ANK001', desc: '<p>Stunning heavy embroidered Anarkali suit with intricate thread work and mirror embellishments. Comes with matching churidar and dupatta. Perfect for festive occasions and weddings.</p>' },
    { name: 'Georgette Silk Anarkali Set', slug: 'georgette-silk-anarkali-set', cat: 'anarkali-suits', mrp: 6000, sp: 3999, img: 4, color: 'Navy Blue', size: 'L', sku: 'ANK002', desc: '<p>Elegant georgette silk Anarkali suit with minimal yet sophisticated embroidery. Features a floor-length kurta with fitted churidar. Includes printed dupatta. Ideal for formal events.</p>' },
    { name: 'Printed Floral Anarkali', slug: 'printed-floral-anarkali', cat: 'anarkali-suits', mrp: 3500, sp: 2299, img: 5, color: 'Peach', size: 'S', sku: 'ANK003', desc: '<p>Vibrant floral printed Anarkali suit in soft peach tones. Features digital print design with contrast border. Lightweight fabric perfect for summer functions and casual wear.</p>' },
    // Kurta Sets
    { name: 'Cotton Printed Kurta Set', slug: 'cotton-printed-kurta-set', cat: 'kurta-sets', mrp: 2800, sp: 1899, img: 6, color: 'Yellow', size: 'M', sku: 'KUR001', desc: '<p>Comfortable pure cotton kurta set with vibrant block print design. Features A-line kurta with matching palazzo pants and dupatta. Perfect for daily wear, festivals and casual outings.</p>' },
    { name: 'Silk Blend Kurta with Palazzo', slug: 'silk-blend-kurta-with-palazzo', cat: 'kurta-sets', mrp: 5500, sp: 3499, img: 7, color: 'Navy', size: 'L', sku: 'KUR002', desc: '<p>Premium silk blend straight kurta paired with wide leg palazzo pants. Features subtle embroidery at neckline and hem. Elegant and comfortable for office wear or evening events.</p>' },
    { name: 'Embroidered Lawn Kurta Set', slug: 'embroidered-lawn-kurta-set', cat: 'kurta-sets', mrp: 3200, sp: 2199, img: 8, color: 'Sky Blue', size: 'S', sku: 'KUR003', desc: '<p>Soft lawn fabric kurta set with delicate floral embroidery. Includes straight kurta, salwar and dupatta. Breathable fabric ideal for summer events, Eid and casual occasions.</p>' },
    // Lehengas
    { name: 'Bridal Lehenga Choli Set', slug: 'bridal-lehenga-choli-set', cat: 'lehengas', mrp: 28000, sp: 19999, img: 9, color: 'Red', size: 'M', sku: 'LEH001', desc: '<p>Opulent bridal lehenga in rich red velvet with intricate gold zari embroidery. Features a heavily embellished choli and net dupatta with sequin border. The ultimate bridal ensemble for your special day.</p>' },
    { name: 'Mirror Work Lehenga Set', slug: 'mirror-work-lehenga-set', cat: 'lehengas', mrp: 9500, sp: 6999, img: 10, color: 'Emerald Green', size: 'L', sku: 'LEH002', desc: '<p>Vibrant emerald green lehenga with traditional mirror work and colorful thread embroidery. Features full flare skirt with matching blouse and dupatta. Perfect for Navratri and festive celebrations.</p>' },
    { name: 'Silk Lehenga with Dupatta', slug: 'silk-lehenga-with-dupatta', cat: 'lehengas', mrp: 14000, sp: 9999, img: 11, color: 'Pink', size: 'S', sku: 'LEH003', desc: '<p>Graceful pure silk lehenga in blush pink with zari border and subtle embroidery. Includes matching silk blouse and sheer dupatta with embroidered edges. Ideal for sangeet, mehndi and reception ceremonies.</p>' },
    // Bridal Sarees
    { name: 'Heavy Zari Bridal Saree', slug: 'heavy-zari-bridal-saree', cat: 'bridal-sarees', mrp: 22000, sp: 15999, img: 12, color: 'Maroon', size: 'Free Size', sku: 'BRS001', desc: '<p>Magnificent heavy zari bridal saree in deep maroon with all-over golden embroidery. Features a grand pallu with traditional motifs and broad zari border. Includes embroidered blouse piece. A true heirloom piece.</p>' },
    { name: 'Tissue Silk Bridal Saree', slug: 'tissue-silk-bridal-saree', cat: 'bridal-sarees', mrp: 18000, sp: 12999, img: 13, color: 'Gold', size: 'Free Size', sku: 'BRS002', desc: '<p>Luxurious tissue silk bridal saree with shimmering golden finish and floral zari work. The lightweight yet regal fabric drapes beautifully. Perfect for reception ceremonies and intimate wedding functions.</p>' },
    { name: 'Benarasi Bridal Saree', slug: 'benarasi-bridal-saree', cat: 'bridal-sarees', mrp: 25000, sp: 18499, img: 14, color: 'Red', size: 'Free Size', sku: 'BRS003', desc: '<p>Classic Benarasi bridal saree handwoven in Varanasi with pure silk and real zari. Features buta motifs throughout the body and an elaborate pallu. Passed down traditions woven into every thread.</p>' },
    // Designer Suits
    { name: 'Palazzo Designer Suit Set', slug: 'palazzo-designer-suit-set', cat: 'designer-suits', mrp: 7000, sp: 4999, img: 15, color: 'Lavender', size: 'M', sku: 'DES001', desc: '<p>Contemporary palazzo designer suit set in soft lavender georgette. Features a long kurti with contrast embroidery, wide-leg palazzo and sheer dupatta. Elegant fusion of modern cuts with traditional embellishments.</p>' },
    { name: 'Straight Cut Designer Suit', slug: 'straight-cut-designer-suit', cat: 'designer-suits', mrp: 5500, sp: 3799, img: 16, color: 'Beige', size: 'L', sku: 'DES002', desc: '<p>Sophisticated straight cut designer suit in natural beige with subtle tone-on-tone embroidery. Includes straight kurta, cigarette pants and printed dupatta. Perfect for office wear and daytime events.</p>' },
    { name: 'Anarkali Designer Set', slug: 'anarkali-designer-set', cat: 'designer-suits', mrp: 9500, sp: 6999, img: 17, color: 'Teal', size: 'S', sku: 'DES003', desc: '<p>Bold teal Anarkali designer set with gold thread embroidery and pearl detailing. Floor-length silhouette with fitted churidar and matching dupatta. Makes a stunning statement at parties and evening events.</p>' },
    // Festive Wear
    { name: 'Diwali Special Saree', slug: 'diwali-special-saree', cat: 'festive-wear', mrp: 6000, sp: 4299, img: 18, color: 'Orange', size: 'Free Size', sku: 'FES001', desc: '<p>Celebrate Diwali in this radiant orange saree with golden embroidery and sequin work. The festive motifs and vibrant color capture the spirit of the festival. Includes embroidered blouse piece.</p>' },
    { name: 'Festive Embellished Kurta', slug: 'festive-embellished-kurta', cat: 'festive-wear', mrp: 4000, sp: 2799, img: 19, color: 'Green', size: 'M', sku: 'FES002', desc: '<p>Festive green kurta set with heavy sequin and thread embroidery on yoke and hem. Includes palazzo pants and matching dupatta with mirror work border. Perfect for all festive occasions year-round.</p>' },
    { name: 'Festive Lehenga Set', slug: 'festive-lehenga-set', cat: 'festive-wear', mrp: 8500, sp: 5999, img: 20, color: 'Pink', size: 'L', sku: 'FES003', desc: '<p>Gorgeous festive lehenga in hot pink with golden embroidery and bead work. The full flare skirt features layered net with sequin border. Matching blouse and dupatta included. Ideal for Navratri and Diwali celebrations.</p>' },
    // Party Wear
    { name: 'Georgette Party Saree', slug: 'georgette-party-saree', cat: 'party-wear', mrp: 5500, sp: 3799, img: 21, color: 'Royal Blue', size: 'Free Size', sku: 'PAR001', desc: '<p>Glamorous royal blue georgette saree with sequin and thread embroidery on pallu and border. The flowing fabric and modern design make it perfect for cocktail parties, receptions and evening events.</p>' },
    { name: 'Sequin Party Suit', slug: 'sequin-party-suit', cat: 'party-wear', mrp: 6000, sp: 4199, img: 22, color: 'Silver', size: 'M', sku: 'PAR002', desc: '<p>Show-stopping silver sequin party suit with all-over shimmer and modern silhouette. Features a knee-length kurta with fitted pants and embroidered dupatta. The ultimate party outfit for nights out.</p>' },
    { name: 'Net Embroidered Party Lehenga', slug: 'net-embroidered-party-lehenga', cat: 'party-wear', mrp: 10000, sp: 6999, img: 23, color: 'Black', size: 'S', sku: 'PAR003', desc: '<p>Edgy black net lehenga with heavy gold embroidery and sequin work throughout. Features a heavily embellished blouse and sheer dupatta. The perfect blend of contemporary style and traditional craftsmanship for parties.</p>' },
]

async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.')

    // Clear existing data
    console.log('Clearing old data...')
    await Promise.all([
        Category.deleteMany({}),
        Media.deleteMany({}),
        Product.deleteMany({}),
        Variant.deleteMany({}),
    ])
    console.log('Cleared.')

    // Insert categories
    console.log('Inserting categories...')
    const catDocs = await Category.insertMany(CATEGORIES)
    const catMap = {}
    catDocs.forEach(c => { catMap[c.slug] = c._id })
    console.log(`Inserted ${catDocs.length} categories.`)

    // Insert products, media, variants
    console.log('Inserting products, media, variants...')
    for (const p of PRODUCTS_DATA) {
        // Create media record
        const [media] = await Media.insertMany([{
            asset_id: `seed_${p.sku}`,
            public_id: `sarees/${p.slug}`,
            path: `sarees/${p.slug}`,
            thumbnail_url: thumbUrl(p.slug),
            secure_url: imgUrl(p.slug),
            alt: p.name,
            title: p.name,
        }])

        // Create product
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

        // Create variant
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
    console.log(`   Variants:   ${PRODUCTS_DATA.length}`)
    console.log(`   Media:      ${PRODUCTS_DATA.length}`)

    await mongoose.disconnect()
}

seed().catch(err => {
    console.error(err)
    process.exit(1)
})
