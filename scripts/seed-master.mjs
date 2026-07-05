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
if (!MONGODB_URI) { console.error('MONGODB_URI not found'); process.exit(1) }

// ── Schemas ──────────────────────────────────────────────────────────────────
const ObjectId = mongoose.Schema.Types.ObjectId

const userSchema = new mongoose.Schema({
    role: { type: String, enum: ['user', 'admin', 'vendor', 'superadmin'], default: 'user' },
    vendorProfile: { type: ObjectId, ref: 'Vendor', default: null },
    name: String, email: { type: String, unique: true }, password: String,
    authProvider: { type: String, default: 'local' },
    isEmailVerified: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null }
}, { timestamps: true })

const vendorSchema = new mongoose.Schema({
    user: { type: ObjectId, ref: 'User', unique: true },
    storeName: String, storeSlug: { type: String, unique: true, lowercase: true },
    storeDescription: String, status: { type: String, default: 'approved' },
    commissionRate: { type: Number, default: 10 },
    contactEmail: String, contactPhone: String, deletedAt: { type: Date, default: null }
}, { timestamps: true })

const categorySchema = new mongoose.Schema(
    { name: String, slug: String, deletedAt: { type: Date, default: null } },
    { timestamps: true }
)

const mediaSchema = new mongoose.Schema({
    asset_id: String, public_id: String, path: String,
    thumbnail_url: String, secure_url: String, alt: String, title: String,
    deletedAt: { type: Date, default: null }
}, { timestamps: true })

const productSchema = new mongoose.Schema({
    name: String, slug: String,
    category: ObjectId, vendor: { type: ObjectId, default: null },
    mrp: Number, sellingPrice: Number, discountPercentage: Number,
    media: [ObjectId], description: String, deletedAt: { type: Date, default: null }
}, { timestamps: true })

const variantSchema = new mongoose.Schema({
    product: ObjectId, color: String, size: String,
    mrp: Number, sellingPrice: Number, discountPercentage: Number,
    sku: String, media: [ObjectId], deletedAt: { type: Date, default: null }
}, { timestamps: true })

const User = mongoose.model('User', userSchema, 'users')
const Vendor = mongoose.model('Vendor', vendorSchema, 'vendors')
const Category = mongoose.model('Category', categorySchema, 'categories')
const Media = mongoose.model('Media', mediaSchema, 'medias')
const Product = mongoose.model('Product', productSchema, 'products')
const Variant = mongoose.model('ProductVariant', variantSchema, 'productvariants')

// ── Data ─────────────────────────────────────────────────────────────────────
const hash = (p) => bcrypt.hash(p, 10)
const pimg = (s, w = 600, h = 800) => `https://picsum.photos/seed/${s}/${w}/${h}`
const pthumb = (s) => `https://picsum.photos/seed/${s}/200/200`
const uimg = (id, w = 600, h = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=80`
const uthumb = (id) => `https://images.unsplash.com/photo-${id}?w=200&h=200&fit=crop&q=80`

const SUPERADMIN = { email: 'superadmin@rhino.com', password: 'Super@1234', name: 'Super Admin' }

const VENDORS_DATA = [
    {
        email: 'vendor1@rhino.com', password: 'Vendor@1234', name: 'Arjun Sharma',
        storeName: 'Urban Threads', storeSlug: 'urban-threads',
        storeDescription: 'Premium urban streetwear for the modern wardrobe.',
        contactEmail: 'vendor1@rhino.com', contactPhone: '9876543210', commissionRate: 10
    },
    {
        email: 'vendor2@rhino.com', password: 'Vendor@1234', name: 'Priya Nair',
        storeName: 'Desi Weaves', storeSlug: 'desi-weaves',
        storeDescription: 'Handcrafted traditional Indian textiles and ethnic wear.',
        contactEmail: 'vendor2@rhino.com', contactPhone: '9876543211', commissionRate: 12
    },
    {
        email: 'vendor3@rhino.com', password: 'Vendor@1234', name: 'Rahul Mehta',
        storeName: 'SportZone', storeSlug: 'sport-zone',
        storeDescription: 'Performance sportswear and athleisure for every athlete.',
        contactEmail: 'vendor3@rhino.com', contactPhone: '9876543212', commissionRate: 8
    }
]

const TEST_USER = { email: 'customer@rhino.com', password: 'Customer@1234', name: 'Test Customer' }

const CATEGORIES = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai' },
    { name: 'Premium Handloom', slug: 'premium-handloom' },
    { name: 'Miniature Xorai', slug: 'miniature-xorai' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa' },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts' },
]

// vendorKey: 0=Urban Threads, 1=Desi Weaves, 2=SportZone, null=no vendor
const PRODUCTS = [
    // ── UNCOVERED XORAI
    { cat:'uncovered-xorai', sku:'XOR001', name:'Traditional Uncovered Xorai', slug:'traditional-uncovered-xorai', mrp:1800, sp:1299, color:'Gold', size:'Medium', vendorKey:1, img:uimg('1578662996442-48f60103fc96'), thumb:uthumb('1578662996442-48f60103fc96'), desc:'<p>A beautifully handcrafted traditional Assamese Xorai made by skilled bell metal artisans. Used in religious ceremonies and as a ceremonial offering tray.</p>' },
    { cat:'uncovered-xorai', sku:'XOR002', name:'Large Ceremonial Brass Xorai', slug:'large-ceremonial-brass-xorai', mrp:3200, sp:2499, color:'Antique Gold', size:'Large', vendorKey:1, img:uimg('1558618666-fcd25c85cd64'), thumb:uthumb('1558618666-fcd25c85cd64'), desc:'<p>An impressive large-sized ceremonial Xorai crafted from premium bell metal. Ideal for temple offerings and puja ceremonies.</p>' },
    { cat:'uncovered-xorai', sku:'XOR003', name:'Engraved Xorai with Stand', slug:'engraved-xorai-with-stand', mrp:2500, sp:1899, color:'Bronze', size:'Medium', vendorKey:2, img:pimg('xorai-engraved'), thumb:pthumb('xorai-engraved'), desc:'<p>An elegantly engraved Xorai complete with a matching stand. Fine floral engravings hand-done by master craftsmen of Sarthebari.</p>' },
    { cat:'uncovered-xorai', sku:'XOR004', name:'Wedding Special Xorai Set', slug:'wedding-special-xorai-set', mrp:4500, sp:3499, color:'Gold', size:'Set of 2', vendorKey:1, img:pimg('xorai-wedding'), thumb:pthumb('xorai-wedding'), desc:'<p>A premium pair of Xorais specially crafted for weddings. Comes in a gift-ready box.</p>' },
    { cat:'uncovered-xorai', sku:'XOR005', name:'Small Puja Xorai', slug:'small-puja-xorai', mrp:950, sp:699, color:'Bright Gold', size:'Small', vendorKey:2, img:pimg('xorai-small-puja'), thumb:pthumb('xorai-small-puja'), desc:'<p>A compact and affordable Xorai perfect for daily puja use. Lightweight yet beautifully crafted.</p>' },
    { cat:'uncovered-xorai', sku:'XOR006', name:'Antique Finish Decorative Xorai', slug:'antique-finish-decorative-xorai', mrp:2800, sp:2199, color:'Antique Bronze', size:'Medium', vendorKey:0, img:pimg('xorai-antique'), thumb:pthumb('xorai-antique'), desc:'<p>A stunning Xorai with a specially treated antique finish. Perfect as a home décor piece or collector\'s item.</p>' },

    // ── PREMIUM HANDLOOM
    { cat:'premium-handloom', sku:'HND001', name:'Assam Muga Silk Mekhela Chador', slug:'assam-muga-silk-mekhela-chador', mrp:8500, sp:6999, color:'Natural Gold', size:'Free Size', vendorKey:1, img:uimg('1583391733956-3750e0ff4e8b'), thumb:uthumb('1583391733956-3750e0ff4e8b'), desc:'<p>Premium Assam Muga silk Mekhela Chador handwoven on traditional looms. A timeless heirloom piece.</p>' },
    { cat:'premium-handloom', sku:'HND002', name:'Eri Silk Mekhela Chador', slug:'eri-silk-mekhela-chador', mrp:5500, sp:4299, color:'Ivory White', size:'Free Size', vendorKey:1, img:uimg('1529626455594-4ff0802cfb7e'), thumb:uthumb('1529626455594-4ff0802cfb7e'), desc:'<p>Soft and warm Eri silk Mekhela Chador — the "Ahimsa silk" produced without harming the silkworm.</p>' },
    { cat:'premium-handloom', sku:'HND003', name:'Pat Silk Designer Mekhela', slug:'pat-silk-designer-mekhela', mrp:12000, sp:9499, color:'Deep Red', size:'Free Size', vendorKey:1, img:uimg('1610030469983-98e550d6193c'), thumb:uthumb('1610030469983-98e550d6193c'), desc:'<p>Exquisite Pat silk Mekhela Chador with intricate traditional motifs woven in gold zari thread.</p>' },
    { cat:'premium-handloom', sku:'HND004', name:'Cotton Handloom Mekhela Set', slug:'cotton-handloom-mekhela-set', mrp:2800, sp:1999, color:'Multicolor', size:'Free Size', vendorKey:1, img:pimg('handloom-cotton'), thumb:pthumb('handloom-cotton'), desc:'<p>Comfortable and vibrant cotton Mekhela Chador handwoven with traditional geometric patterns.</p>' },
    { cat:'premium-handloom', sku:'HND005', name:'Muga Silk Dupatta', slug:'muga-silk-dupatta', mrp:3200, sp:2499, color:'Golden', size:'Free Size', vendorKey:1, img:pimg('muga-dupatta'), thumb:pthumb('muga-dupatta'), desc:'<p>A lightweight Muga silk dupatta with delicate woven border. Sourced directly from weavers of Sualkuchi.</p>' },
    { cat:'premium-handloom', sku:'HND006', name:'Bihu Special Silk Chador', slug:'bihu-special-silk-chador', mrp:6500, sp:4999, color:'Crimson Red', size:'Free Size', vendorKey:0, img:pimg('bihu-silk'), thumb:pthumb('bihu-silk'), desc:'<p>A festive silk Chador crafted especially for Bihu celebrations. Woven with traditional Assamese motifs.</p>' },
    { cat:'premium-handloom', sku:'HND007', name:'Jonbiri Cotton Mekhela', slug:'jonbiri-cotton-mekhela', mrp:1800, sp:1299, color:'Light Blue', size:'Free Size', vendorKey:0, img:pimg('jonbiri-mekhela'), thumb:pthumb('jonbiri-mekhela'), desc:'<p>A beautiful Jonbiri (moonflower) pattern cotton Mekhela handwoven in Sualkuchi.</p>' },

    // ── MINIATURE XORAI
    { cat:'miniature-xorai', sku:'MXR001', name:'Miniature Decorative Xorai', slug:'miniature-decorative-xorai', mrp:650, sp:449, color:'Gold', size:'Mini', vendorKey:2, img:uimg('1609862400820-a9cf1eeafc81'), thumb:uthumb('1609862400820-a9cf1eeafc81'), desc:'<p>A charming miniature Xorai perfect for home décor, office desks, or as a souvenir.</p>' },
    { cat:'miniature-xorai', sku:'MXR002', name:'Mini Xorai Gift Set of 3', slug:'mini-xorai-gift-set-of-3', mrp:1800, sp:1299, color:'Antique Gold', size:'Set of 3', vendorKey:2, img:pimg('mini-xorai-set'), thumb:pthumb('mini-xorai-set'), desc:'<p>A lovely set of 3 miniature Xorais in graduating sizes. Comes in a traditional wooden box.</p>' },
    { cat:'miniature-xorai', sku:'MXR003', name:'Collectible Mini Brass Xorai', slug:'collectible-mini-brass-xorai', mrp:850, sp:599, color:'Bright Brass', size:'Mini', vendorKey:2, img:pimg('mini-brass-xorai'), thumb:pthumb('mini-brass-xorai'), desc:'<p>A collectible miniature Xorai with intricate Assamese motifs engraved around the rim.</p>' },
    { cat:'miniature-xorai', sku:'MXR004', name:'Table Decor Mini Xorai with Peacock', slug:'table-decor-mini-xorai-peacock', mrp:1200, sp:899, color:'Gold & Green', size:'Small', vendorKey:0, img:pimg('mini-xorai-peacock'), thumb:pthumb('mini-xorai-peacock'), desc:'<p>A stunning mini Xorai decorated with a handcrafted peacock on the lid.</p>' },
    { cat:'miniature-xorai', sku:'MXR005', name:'Petit Xorai Souvenir', slug:'petit-xorai-souvenir', mrp:450, sp:299, color:'Gold', size:'Tiny', vendorKey:0, img:pimg('petit-xorai'), thumb:pthumb('petit-xorai'), desc:'<p>The most compact version of the traditional Assamese Xorai. Perfect as a keychain charm or souvenir.</p>' },
    { cat:'miniature-xorai', sku:'MXR006', name:'Wedding Favour Mini Xorai', slug:'wedding-favour-mini-xorai', mrp:980, sp:749, color:'Rose Gold', size:'Mini', vendorKey:1, img:pimg('wedding-mini-xorai'), thumb:pthumb('wedding-mini-xorai'), desc:'<p>A rose-gold tinted miniature Xorai ideal for wedding favours and return gifts.</p>' },

    // ── BUDGET GAMUSA
    { cat:'budget-gamusa', sku:'GAM001', name:'Traditional Assam Gamusa', slug:'traditional-assam-gamusa', mrp:450, sp:299, color:'Red & White', size:'Standard', vendorKey:0, img:uimg('1567013127542-490d757e51fc'), thumb:uthumb('1567013127542-490d757e51fc'), desc:'<p>The iconic Assamese Gamusa — a hand-woven cotton cloth with traditional red border patterns.</p>' },
    { cat:'budget-gamusa', sku:'GAM002', name:'Bihu Special Premium Gamusa', slug:'bihu-special-premium-gamusa', mrp:750, sp:549, color:'Red & White', size:'Large', vendorKey:0, img:pimg('gamusa-bihu'), thumb:pthumb('gamusa-bihu'), desc:'<p>A premium quality Gamusa handwoven especially for Bihu. The vibrant red border is wider and more intricate.</p>' },
    { cat:'budget-gamusa', sku:'GAM003', name:'Embroidered Decorative Gamusa', slug:'embroidered-decorative-gamusa', mrp:950, sp:699, color:'Red White Gold', size:'Standard', vendorKey:0, img:pimg('gamusa-embroidered'), thumb:pthumb('gamusa-embroidered'), desc:'<p>A decorative Gamusa enhanced with hand embroidery of traditional Assamese motifs.</p>' },
    { cat:'budget-gamusa', sku:'GAM004', name:'Gamusa Gift Pack of 3', slug:'gamusa-gift-pack-of-3', mrp:1200, sp:849, color:'Red & White', size:'Pack of 3', vendorKey:2, img:pimg('gamusa-pack'), thumb:pthumb('gamusa-pack'), desc:'<p>A thoughtfully curated pack of 3 traditional Gamusas. Perfect for gifting during Bihu and weddings.</p>' },
    { cat:'budget-gamusa', sku:'GAM005', name:'Japi Motif Gamusa', slug:'japi-motif-gamusa', mrp:650, sp:449, color:'Red White Green', size:'Standard', vendorKey:2, img:pimg('gamusa-japi'), thumb:pthumb('gamusa-japi'), desc:'<p>A unique Gamusa featuring the iconic Japi motif woven into the border.</p>' },
    { cat:'budget-gamusa', sku:'GAM006', name:'Handwoven Cotton Gamusa Bulk Pack', slug:'handwoven-cotton-gamusa-bulk', mrp:2000, sp:1399, color:'Red & White', size:'Pack of 6', vendorKey:2, img:pimg('gamusa-bulk'), thumb:pthumb('gamusa-bulk'), desc:'<p>A bulk pack of 6 handwoven cotton Gamusas, perfect for events and ceremonies.</p>' },

    // ── BIHU AND GIFTS
    { cat:'bihu-and-gifts', sku:'BHG001', name:'Assam Heritage Gift Hamper', slug:'assam-heritage-gift-hamper', mrp:2500, sp:1999, color:'Multi', size:'Standard', vendorKey:0, img:uimg('1558642452-9d2a7deb7f62'), thumb:uthumb('1558642452-9d2a7deb7f62'), desc:'<p>A curated gift hamper celebrating the flavours and crafts of Assam.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG002', name:'Bihu Celebration Box', slug:'bihu-celebration-box', mrp:1800, sp:1399, color:'Multi', size:'Medium Box', vendorKey:0, img:pimg('bihu-box'), thumb:pthumb('bihu-box'), desc:'<p>Ring in the Bihu spirit with this specially curated celebration box.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG003', name:'Organic Assam Honey Gift Set', slug:'organic-assam-honey-gift-set', mrp:1200, sp:899, color:'Amber', size:'Set of 2', vendorKey:1, img:pimg('honey-gift'), thumb:pthumb('honey-gift'), desc:'<p>Pure, raw organic honey sourced from the forests of Assam. No additives, no preservatives.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG004', name:'Premium Assam Tea Gift Box', slug:'premium-assam-tea-gift-box', mrp:950, sp:699, color:'Brown', size:'Gift Box', vendorKey:1, img:pimg('assam-tea-gift'), thumb:pthumb('assam-tea-gift'), desc:'<p>A beautifully packaged gift box of premium first-flush Assam tea.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG005', name:'Artisan Craft Gift Bundle', slug:'artisan-craft-gift-bundle', mrp:3200, sp:2499, color:'Multi', size:'Large Box', vendorKey:0, img:pimg('artisan-bundle'), thumb:pthumb('artisan-bundle'), desc:'<p>A generous bundle of Assamese artisan products sourced directly from local craftsmen.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG006', name:'Senehi Bihu Special Combo', slug:'senehi-bihu-special-combo', mrp:4500, sp:3499, color:'Multi', size:'Premium Box', vendorKey:0, img:pimg('senehi-bihu-combo'), thumb:pthumb('senehi-bihu-combo'), desc:'<p>The ultimate Bihu gift — a premium Senehi box featuring our best-selling products.</p>' },

    // ── BELL METAL CRAFTS
    { cat:'bell-metal-crafts', sku:'BEL001', name:'Handcrafted Bell Metal Bowl Set', slug:'handcrafted-bell-metal-bowl-set', mrp:2200, sp:1599, color:'Bronze', size:'Set of 2', vendorKey:2, img:pimg('bell-bowl-set'), thumb:pthumb('bell-bowl-set'), desc:'<p>Exquisite bell metal bowl set handcrafted by master artisans of Sarthebari, Assam.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL002', name:'Kansa Dinner Thali Set', slug:'kansa-dinner-thali-set', mrp:4500, sp:3299, color:'Bronze', size:'Full Set', vendorKey:2, img:pimg('kansa-thali'), thumb:pthumb('kansa-thali'), desc:'<p>A complete Kansa dinner set. Kansa is an Ayurvedic metal known for health benefits.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL003', name:'Bell Metal Water Jug', slug:'bell-metal-water-jug', mrp:1800, sp:1299, color:'Antique Bronze', size:'Medium', vendorKey:2, img:pimg('bell-metal-jug'), thumb:pthumb('bell-metal-jug'), desc:'<p>A beautifully crafted bell metal water jug with traditional Assamese patterns engraved on its body.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL004', name:'Decorative Bell Metal Flower Vase', slug:'decorative-bell-metal-flower-vase', mrp:2800, sp:2099, color:'Gold Bronze', size:'Large', vendorKey:0, img:pimg('bell-metal-vase'), thumb:pthumb('bell-metal-vase'), desc:'<p>An ornate bell metal flower vase with hand-etched floral patterns and traditional borders.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL005', name:'Kansa Drinking Glass Set', slug:'kansa-drinking-glass-set', mrp:1500, sp:1099, color:'Bronze', size:'Set of 4', vendorKey:2, img:pimg('kansa-glasses'), thumb:pthumb('kansa-glasses'), desc:'<p>A set of 4 traditional Kansa drinking glasses. Handmade in Sarthebari, Assam.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL006', name:'Bell Metal Puja Lamp', slug:'bell-metal-puja-lamp', mrp:950, sp:699, color:'Gold', size:'Standard', vendorKey:1, img:pimg('bell-metal-diya'), thumb:pthumb('bell-metal-diya'), desc:'<p>A traditional Assamese bell metal puja lamp with a beautiful peacock motif base.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL007', name:'Tribal Pattern Kansa Bowl', slug:'tribal-pattern-kansa-bowl', mrp:1200, sp:899, color:'Dark Bronze', size:'Medium', vendorKey:1, img:pimg('tribal-kansa'), thumb:pthumb('tribal-kansa'), desc:'<p>A distinctive Kansa bowl featuring tribal patterns inspired by the indigenous art of Assam.</p>' },
]

// ── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.\n')

    // ── 1. USERS ──────────────────────────────────────────────────────────────
    console.log('━━━ USERS ━━━')

    let saUser = await User.findOne({ email: SUPERADMIN.email })
    if (saUser) { console.log(`⚠  Superadmin exists`) } else {
        saUser = await User.create({ name: SUPERADMIN.name, email: SUPERADMIN.email, password: await hash(SUPERADMIN.password), role: 'superadmin', isEmailVerified: true })
        console.log(`✓  Superadmin: ${saUser.email}`)
    }

    let testUser = await User.findOne({ email: TEST_USER.email })
    if (testUser) { console.log(`⚠  Test customer exists`) } else {
        testUser = await User.create({ name: TEST_USER.name, email: TEST_USER.email, password: await hash(TEST_USER.password), role: 'user', isEmailVerified: true })
        console.log(`✓  Customer: ${testUser.email}`)
    }

    const vendorDocs = []
    for (const v of VENDORS_DATA) {
        let user = await User.findOne({ email: v.email })
        let vendor = user ? await Vendor.findOne({ user: user._id }) : null

        if (vendor) { console.log(`⚠  Vendor exists: ${v.storeSlug}`); vendorDocs.push(vendor); continue }

        if (!user) {
            user = await User.create({ name: v.name, email: v.email, password: await hash(v.password), role: 'vendor', isEmailVerified: true })
        }
        vendor = await Vendor.create({ user: user._id, storeName: v.storeName, storeSlug: v.storeSlug, storeDescription: v.storeDescription, contactEmail: v.contactEmail, contactPhone: v.contactPhone, commissionRate: v.commissionRate, status: 'approved' })
        await User.findByIdAndUpdate(user._id, { vendorProfile: vendor._id })
        vendorDocs.push(vendor)
        console.log(`✓  Vendor: ${v.storeSlug} (${v.commissionRate}% commission)`)
    }
    console.log()

    // ── 2. CATEGORIES ─────────────────────────────────────────────────────────
    console.log('━━━ CATEGORIES ━━━')
    await Category.deleteMany({})
    const cats = await Category.insertMany(CATEGORIES)
    const catMap = {}
    cats.forEach(c => { catMap[c.slug] = c._id; console.log(`✓  ${c.name}`) })
    console.log()

    // ── 3. PRODUCTS ───────────────────────────────────────────────────────────
    console.log('━━━ PRODUCTS ━━━')
    await Promise.all([Media.deleteMany({}), Product.deleteMany({}), Variant.deleteMany({})])

    let count = 0
    for (const p of PRODUCTS) {
        const catId = catMap[p.cat]
        if (!catId) { console.warn(`⚠  Category not found: ${p.cat}`); continue }

        const vendorId = p.vendorKey != null ? vendorDocs[p.vendorKey]?._id ?? null : null

        const [media] = await Media.insertMany([{
            asset_id: `seed_${p.sku}`, public_id: `products/${p.slug}`,
            path: `products/${p.slug}`, thumbnail_url: p.thumb,
            secure_url: p.img, alt: p.name, title: p.name,
        }])

        const disc = Math.round(((p.mrp - p.sp) / p.mrp) * 100)
        const product = await Product.create({
            name: p.name, slug: p.slug, category: catId, vendor: vendorId,
            mrp: p.mrp, sellingPrice: p.sp, discountPercentage: disc,
            media: [media._id], description: p.desc,
        })
        await Variant.create({
            product: product._id, color: p.color, size: p.size,
            mrp: p.mrp, sellingPrice: p.sp, discountPercentage: disc,
            sku: p.sku, media: [media._id],
        })
        console.log(`✓  [${p.cat}] ${p.name}`)
        count++
    }
    console.log()

    // ── Summary ───────────────────────────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════')
    console.log('  SEED COMPLETE')
    console.log('═══════════════════════════════════════════════════')
    console.log(`  Categories : ${cats.length}`)
    console.log(`  Products   : ${count}  (with variants & media)`)
    console.log(`  Vendors    : ${vendorDocs.length}`)
    console.log()
    console.log('  CREDENTIALS')
    console.log('  ─────────────────────────────────────────────────')
    console.log(`  SUPERADMIN`)
    console.log(`    Email    : ${SUPERADMIN.email}`)
    console.log(`    Password : ${SUPERADMIN.password}`)
    console.log(`    Panel    : /superadmin/dashboard`)
    console.log()
    console.log(`  VENDORS  (password: Vendor@1234)`)
    for (let i = 0; i < VENDORS_DATA.length; i++) {
        const v = VENDORS_DATA[i]
        console.log(`    ${v.storeName}`)
        console.log(`      Email  : ${v.email}`)
        console.log(`      Store  : /store/${v.storeSlug}`)
        console.log(`      Panel  : /admin/dashboard`)
    }
    console.log()
    console.log(`  CUSTOMER`)
    console.log(`    Email    : ${TEST_USER.email}`)
    console.log(`    Password : ${TEST_USER.password}`)
    console.log('═══════════════════════════════════════════════════')

    await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
