import { connectDB } from "@/lib/databaseConnection";
import { response, catchError } from "@/lib/helperFunction";
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import UserModel from "@/models/User.model";
import VendorModel from "@/models/Vendor.model";

const SEED_SECRET = 'rhino-seed-2024'
const ObjectId = mongoose.Schema.Types.ObjectId

// Inline lightweight models to avoid import conflicts
const CategoryModel = mongoose.models.Category || mongoose.model('Category',
    new mongoose.Schema({ name: String, slug: String, deletedAt: { type: Date, default: null } }, { timestamps: true }),
    'categories'
)
const MediaModel = mongoose.models.Media || mongoose.model('Media',
    new mongoose.Schema({ asset_id: String, public_id: String, path: String, thumbnail_url: String, secure_url: String, alt: String, title: String, deletedAt: { type: Date, default: null } }, { timestamps: true }),
    'medias'
)
const ProductModel = mongoose.models.Product || mongoose.model('Product',
    new mongoose.Schema({ name: String, slug: String, category: mongoose.Schema.Types.ObjectId, vendor: { type: mongoose.Schema.Types.ObjectId, default: null }, mrp: Number, sellingPrice: Number, discountPercentage: Number, media: [mongoose.Schema.Types.ObjectId], description: String, deletedAt: { type: Date, default: null } }, { timestamps: true }),
    'products'
)
const VariantModel = mongoose.models.ProductVariant || mongoose.model('ProductVariant',
    new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, color: String, size: String, mrp: Number, sellingPrice: Number, discountPercentage: Number, sku: String, media: [mongoose.Schema.Types.ObjectId], deletedAt: { type: Date, default: null } }, { timestamps: true }),
    'productvariants'
)

const hash = (p) => bcrypt.hash(p, 10)
const pimg = (s) => `https://picsum.photos/seed/${s}/600/800`
const pthumb = (s) => `https://picsum.photos/seed/${s}/200/200`
const uimg = (id) => `https://images.unsplash.com/photo-${id}?w=600&h=800&fit=crop&q=80`
const uthumb = (id) => `https://images.unsplash.com/photo-${id}?w=200&h=200&fit=crop&q=80`

const SUPERADMIN = { email: 'superadmin@rhino.com', password: 'Super@1234', name: 'Super Admin' }
const TEST_USER = { email: 'customer@rhino.com', password: 'Customer@1234', name: 'Test Customer' }
const VENDORS_DATA = [
    { email: 'vendor1@rhino.com', password: 'Vendor@1234', name: 'Arjun Sharma', storeName: 'Urban Threads', storeSlug: 'urban-threads', storeDescription: 'Premium urban streetwear for the modern wardrobe.', contactEmail: 'vendor1@rhino.com', contactPhone: '9876543210', commissionRate: 10 },
    { email: 'vendor2@rhino.com', password: 'Vendor@1234', name: 'Priya Nair', storeName: 'Desi Weaves', storeSlug: 'desi-weaves', storeDescription: 'Handcrafted traditional Indian textiles and ethnic wear.', contactEmail: 'vendor2@rhino.com', contactPhone: '9876543211', commissionRate: 12 },
    { email: 'vendor3@rhino.com', password: 'Vendor@1234', name: 'Rahul Mehta', storeName: 'SportZone', storeSlug: 'sport-zone', storeDescription: 'Performance sportswear and athleisure for every athlete.', contactEmail: 'vendor3@rhino.com', contactPhone: '9876543212', commissionRate: 8 },
]
const CATEGORIES = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai' },
    { name: 'Premium Handloom', slug: 'premium-handloom' },
    { name: 'Miniature Xorai', slug: 'miniature-xorai' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa' },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts' },
]
const PRODUCTS = [
    { cat:'uncovered-xorai', sku:'XOR001', name:'Traditional Uncovered Xorai', slug:'traditional-uncovered-xorai', mrp:1800, sp:1299, color:'Gold', size:'Medium', vk:1, img:uimg('1578662996442-48f60103fc96'), thumb:uthumb('1578662996442-48f60103fc96'), desc:'<p>A beautifully handcrafted traditional Assamese Xorai made by skilled bell metal artisans.</p>' },
    { cat:'uncovered-xorai', sku:'XOR002', name:'Large Ceremonial Brass Xorai', slug:'large-ceremonial-brass-xorai', mrp:3200, sp:2499, color:'Antique Gold', size:'Large', vk:1, img:uimg('1558618666-fcd25c85cd64'), thumb:uthumb('1558618666-fcd25c85cd64'), desc:'<p>An impressive large-sized ceremonial Xorai crafted from premium bell metal.</p>' },
    { cat:'uncovered-xorai', sku:'XOR003', name:'Engraved Xorai with Stand', slug:'engraved-xorai-with-stand', mrp:2500, sp:1899, color:'Bronze', size:'Medium', vk:2, img:pimg('xorai-engraved'), thumb:pthumb('xorai-engraved'), desc:'<p>An elegantly engraved Xorai complete with a matching stand.</p>' },
    { cat:'uncovered-xorai', sku:'XOR004', name:'Wedding Special Xorai Set', slug:'wedding-special-xorai-set', mrp:4500, sp:3499, color:'Gold', size:'Set of 2', vk:1, img:pimg('xorai-wedding'), thumb:pthumb('xorai-wedding'), desc:'<p>A premium pair of Xorais specially crafted for weddings.</p>' },
    { cat:'uncovered-xorai', sku:'XOR005', name:'Small Puja Xorai', slug:'small-puja-xorai', mrp:950, sp:699, color:'Bright Gold', size:'Small', vk:2, img:pimg('xorai-small-puja'), thumb:pthumb('xorai-small-puja'), desc:'<p>A compact and affordable Xorai perfect for daily puja use.</p>' },
    { cat:'uncovered-xorai', sku:'XOR006', name:'Antique Finish Decorative Xorai', slug:'antique-finish-decorative-xorai', mrp:2800, sp:2199, color:'Antique Bronze', size:'Medium', vk:0, img:pimg('xorai-antique'), thumb:pthumb('xorai-antique'), desc:'<p>A stunning Xorai with a specially treated antique finish.</p>' },
    { cat:'premium-handloom', sku:'HND001', name:'Assam Muga Silk Mekhela Chador', slug:'assam-muga-silk-mekhela-chador', mrp:8500, sp:6999, color:'Natural Gold', size:'Free Size', vk:1, img:uimg('1583391733956-3750e0ff4e8b'), thumb:uthumb('1583391733956-3750e0ff4e8b'), desc:'<p>Premium Assam Muga silk Mekhela Chador handwoven on traditional looms.</p>' },
    { cat:'premium-handloom', sku:'HND002', name:'Eri Silk Mekhela Chador', slug:'eri-silk-mekhela-chador', mrp:5500, sp:4299, color:'Ivory White', size:'Free Size', vk:1, img:uimg('1529626455594-4ff0802cfb7e'), thumb:uthumb('1529626455594-4ff0802cfb7e'), desc:'<p>Soft and warm Eri silk Mekhela Chador — the Ahimsa silk.</p>' },
    { cat:'premium-handloom', sku:'HND003', name:'Pat Silk Designer Mekhela', slug:'pat-silk-designer-mekhela', mrp:12000, sp:9499, color:'Deep Red', size:'Free Size', vk:1, img:uimg('1610030469983-98e550d6193c'), thumb:uthumb('1610030469983-98e550d6193c'), desc:'<p>Exquisite Pat silk Mekhela Chador with intricate motifs in gold zari thread.</p>' },
    { cat:'premium-handloom', sku:'HND004', name:'Cotton Handloom Mekhela Set', slug:'cotton-handloom-mekhela-set', mrp:2800, sp:1999, color:'Multicolor', size:'Free Size', vk:1, img:pimg('handloom-cotton'), thumb:pthumb('handloom-cotton'), desc:'<p>Comfortable cotton Mekhela Chador with traditional geometric patterns.</p>' },
    { cat:'premium-handloom', sku:'HND005', name:'Muga Silk Dupatta', slug:'muga-silk-dupatta', mrp:3200, sp:2499, color:'Golden', size:'Free Size', vk:1, img:pimg('muga-dupatta'), thumb:pthumb('muga-dupatta'), desc:'<p>A lightweight Muga silk dupatta from weavers of Sualkuchi.</p>' },
    { cat:'premium-handloom', sku:'HND006', name:'Bihu Special Silk Chador', slug:'bihu-special-silk-chador', mrp:6500, sp:4999, color:'Crimson Red', size:'Free Size', vk:0, img:pimg('bihu-silk'), thumb:pthumb('bihu-silk'), desc:'<p>A festive silk Chador crafted especially for Bihu celebrations.</p>' },
    { cat:'premium-handloom', sku:'HND007', name:'Jonbiri Cotton Mekhela', slug:'jonbiri-cotton-mekhela', mrp:1800, sp:1299, color:'Light Blue', size:'Free Size', vk:0, img:pimg('jonbiri-mekhela'), thumb:pthumb('jonbiri-mekhela'), desc:'<p>Jonbiri pattern cotton Mekhela handwoven in Sualkuchi.</p>' },
    { cat:'miniature-xorai', sku:'MXR001', name:'Miniature Decorative Xorai', slug:'miniature-decorative-xorai', mrp:650, sp:449, color:'Gold', size:'Mini', vk:2, img:uimg('1609862400820-a9cf1eeafc81'), thumb:uthumb('1609862400820-a9cf1eeafc81'), desc:'<p>A charming miniature Xorai perfect for home décor or as a souvenir.</p>' },
    { cat:'miniature-xorai', sku:'MXR002', name:'Mini Xorai Gift Set of 3', slug:'mini-xorai-gift-set-of-3', mrp:1800, sp:1299, color:'Antique Gold', size:'Set of 3', vk:2, img:pimg('mini-xorai-set'), thumb:pthumb('mini-xorai-set'), desc:'<p>A lovely set of 3 miniature Xorais in graduating sizes.</p>' },
    { cat:'miniature-xorai', sku:'MXR003', name:'Collectible Mini Brass Xorai', slug:'collectible-mini-brass-xorai', mrp:850, sp:599, color:'Bright Brass', size:'Mini', vk:2, img:pimg('mini-brass-xorai'), thumb:pthumb('mini-brass-xorai'), desc:'<p>A collectible miniature Xorai with intricate Assamese motifs.</p>' },
    { cat:'miniature-xorai', sku:'MXR004', name:'Table Decor Mini Xorai with Peacock', slug:'table-decor-mini-xorai-peacock', mrp:1200, sp:899, color:'Gold & Green', size:'Small', vk:0, img:pimg('mini-xorai-peacock'), thumb:pthumb('mini-xorai-peacock'), desc:'<p>A stunning mini Xorai decorated with a handcrafted peacock.</p>' },
    { cat:'miniature-xorai', sku:'MXR005', name:'Petit Xorai Souvenir', slug:'petit-xorai-souvenir', mrp:450, sp:299, color:'Gold', size:'Tiny', vk:0, img:pimg('petit-xorai'), thumb:pthumb('petit-xorai'), desc:'<p>The most compact Xorai. Perfect as a keychain charm or souvenir.</p>' },
    { cat:'miniature-xorai', sku:'MXR006', name:'Wedding Favour Mini Xorai', slug:'wedding-favour-mini-xorai', mrp:980, sp:749, color:'Rose Gold', size:'Mini', vk:1, img:pimg('wedding-mini-xorai'), thumb:pthumb('wedding-mini-xorai'), desc:'<p>Rose-gold miniature Xorai ideal for wedding favours.</p>' },
    { cat:'budget-gamusa', sku:'GAM001', name:'Traditional Assam Gamusa', slug:'traditional-assam-gamusa', mrp:450, sp:299, color:'Red & White', size:'Standard', vk:0, img:uimg('1567013127542-490d757e51fc'), thumb:uthumb('1567013127542-490d757e51fc'), desc:'<p>The iconic Assamese Gamusa — hand-woven cotton with traditional red border.</p>' },
    { cat:'budget-gamusa', sku:'GAM002', name:'Bihu Special Premium Gamusa', slug:'bihu-special-premium-gamusa', mrp:750, sp:549, color:'Red & White', size:'Large', vk:0, img:pimg('gamusa-bihu'), thumb:pthumb('gamusa-bihu'), desc:'<p>Premium Gamusa handwoven especially for Bihu.</p>' },
    { cat:'budget-gamusa', sku:'GAM003', name:'Embroidered Decorative Gamusa', slug:'embroidered-decorative-gamusa', mrp:950, sp:699, color:'Red White Gold', size:'Standard', vk:0, img:pimg('gamusa-embroidered'), thumb:pthumb('gamusa-embroidered'), desc:'<p>Decorative Gamusa with hand embroidery of traditional Assamese motifs.</p>' },
    { cat:'budget-gamusa', sku:'GAM004', name:'Gamusa Gift Pack of 3', slug:'gamusa-gift-pack-of-3', mrp:1200, sp:849, color:'Red & White', size:'Pack of 3', vk:2, img:pimg('gamusa-pack'), thumb:pthumb('gamusa-pack'), desc:'<p>A curated pack of 3 traditional Gamusas. Perfect for gifting.</p>' },
    { cat:'budget-gamusa', sku:'GAM005', name:'Japi Motif Gamusa', slug:'japi-motif-gamusa', mrp:650, sp:449, color:'Red White Green', size:'Standard', vk:2, img:pimg('gamusa-japi'), thumb:pthumb('gamusa-japi'), desc:'<p>Unique Gamusa with iconic Japi motif woven into the border.</p>' },
    { cat:'budget-gamusa', sku:'GAM006', name:'Handwoven Gamusa Bulk Pack', slug:'handwoven-cotton-gamusa-bulk', mrp:2000, sp:1399, color:'Red & White', size:'Pack of 6', vk:2, img:pimg('gamusa-bulk'), thumb:pthumb('gamusa-bulk'), desc:'<p>Bulk pack of 6 handwoven cotton Gamusas for events and ceremonies.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG001', name:'Assam Heritage Gift Hamper', slug:'assam-heritage-gift-hamper', mrp:2500, sp:1999, color:'Multi', size:'Standard', vk:0, img:uimg('1558642452-9d2a7deb7f62'), thumb:uthumb('1558642452-9d2a7deb7f62'), desc:'<p>A curated gift hamper celebrating the flavours and crafts of Assam.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG002', name:'Bihu Celebration Box', slug:'bihu-celebration-box', mrp:1800, sp:1399, color:'Multi', size:'Medium Box', vk:0, img:pimg('bihu-box'), thumb:pthumb('bihu-box'), desc:'<p>Ring in the Bihu spirit with this specially curated celebration box.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG003', name:'Organic Assam Honey Gift Set', slug:'organic-assam-honey-gift-set', mrp:1200, sp:899, color:'Amber', size:'Set of 2', vk:1, img:pimg('honey-gift'), thumb:pthumb('honey-gift'), desc:'<p>Pure raw organic honey sourced from the forests of Assam.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG004', name:'Premium Assam Tea Gift Box', slug:'premium-assam-tea-gift-box', mrp:950, sp:699, color:'Brown', size:'Gift Box', vk:1, img:pimg('assam-tea-gift'), thumb:pthumb('assam-tea-gift'), desc:'<p>Beautifully packaged gift box of premium first-flush Assam tea.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG005', name:'Artisan Craft Gift Bundle', slug:'artisan-craft-gift-bundle', mrp:3200, sp:2499, color:'Multi', size:'Large Box', vk:0, img:pimg('artisan-bundle'), thumb:pthumb('artisan-bundle'), desc:'<p>A generous bundle of Assamese artisan products from local craftsmen.</p>' },
    { cat:'bihu-and-gifts', sku:'BHG006', name:'Senehi Bihu Special Combo', slug:'senehi-bihu-special-combo', mrp:4500, sp:3499, color:'Multi', size:'Premium Box', vk:0, img:pimg('senehi-bihu-combo'), thumb:pthumb('senehi-bihu-combo'), desc:'<p>The ultimate Bihu gift — a premium Senehi box featuring best-selling products.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL001', name:'Handcrafted Bell Metal Bowl Set', slug:'handcrafted-bell-metal-bowl-set', mrp:2200, sp:1599, color:'Bronze', size:'Set of 2', vk:2, img:pimg('bell-bowl-set'), thumb:pthumb('bell-bowl-set'), desc:'<p>Exquisite bell metal bowl set from master artisans of Sarthebari, Assam.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL002', name:'Kansa Dinner Thali Set', slug:'kansa-dinner-thali-set', mrp:4500, sp:3299, color:'Bronze', size:'Full Set', vk:2, img:pimg('kansa-thali'), thumb:pthumb('kansa-thali'), desc:'<p>A complete Kansa dinner set — an Ayurvedic metal known for health benefits.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL003', name:'Bell Metal Water Jug', slug:'bell-metal-water-jug', mrp:1800, sp:1299, color:'Antique Bronze', size:'Medium', vk:2, img:pimg('bell-metal-jug'), thumb:pthumb('bell-metal-jug'), desc:'<p>Bell metal water jug with traditional Assamese patterns engraved on its body.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL004', name:'Decorative Bell Metal Flower Vase', slug:'decorative-bell-metal-flower-vase', mrp:2800, sp:2099, color:'Gold Bronze', size:'Large', vk:0, img:pimg('bell-metal-vase'), thumb:pthumb('bell-metal-vase'), desc:'<p>Ornate bell metal flower vase with hand-etched floral patterns.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL005', name:'Kansa Drinking Glass Set', slug:'kansa-drinking-glass-set', mrp:1500, sp:1099, color:'Bronze', size:'Set of 4', vk:2, img:pimg('kansa-glasses'), thumb:pthumb('kansa-glasses'), desc:'<p>Set of 4 traditional Kansa drinking glasses. Handmade in Sarthebari.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL006', name:'Bell Metal Puja Lamp', slug:'bell-metal-puja-lamp', mrp:950, sp:699, color:'Gold', size:'Standard', vk:1, img:pimg('bell-metal-diya'), thumb:pthumb('bell-metal-diya'), desc:'<p>Traditional Assamese bell metal puja lamp with peacock motif base.</p>' },
    { cat:'bell-metal-crafts', sku:'BEL007', name:'Tribal Pattern Kansa Bowl', slug:'tribal-pattern-kansa-bowl', mrp:1200, sp:899, color:'Dark Bronze', size:'Medium', vk:1, img:pimg('tribal-kansa'), thumb:pthumb('tribal-kansa'), desc:'<p>Distinctive Kansa bowl with tribal patterns inspired by indigenous art of Assam.</p>' },
]

export async function GET(request) {
    try {
        const secret = request.nextUrl.searchParams.get('secret')
        if (secret !== SEED_SECRET) return response(false, 403, 'Forbidden.')

        await connectDB()

        // ── Users
        let saUser = await UserModel.findOne({ email: SUPERADMIN.email })
        if (!saUser) {
            saUser = await UserModel.create({ name: SUPERADMIN.name, email: SUPERADMIN.email, password: await hash(SUPERADMIN.password), role: 'superadmin', isEmailVerified: true })
        }

        const existCust = await UserModel.findOne({ email: TEST_USER.email })
        if (!existCust) {
            await UserModel.create({ name: TEST_USER.name, email: TEST_USER.email, password: await hash(TEST_USER.password), role: 'user', isEmailVerified: true })
        }

        const vendorDocs = []
        for (const v of VENDORS_DATA) {
            let user = await UserModel.findOne({ email: v.email })
            let vendor = user ? await VendorModel.findOne({ user: user._id }) : null
            if (!vendor) {
                if (!user) user = await UserModel.create({ name: v.name, email: v.email, password: await hash(v.password), role: 'vendor', isEmailVerified: true })
                vendor = await VendorModel.create({ user: user._id, storeName: v.storeName, storeSlug: v.storeSlug, storeDescription: v.storeDescription, contactEmail: v.contactEmail, contactPhone: v.contactPhone, commissionRate: v.commissionRate, status: 'approved' })
                await UserModel.findByIdAndUpdate(user._id, { vendorProfile: vendor._id })
            }
            vendorDocs.push(vendor)
        }

        // ── Categories
        await CategoryModel.deleteMany({})
        const cats = await CategoryModel.insertMany(CATEGORIES)
        const catMap = {}
        cats.forEach(c => { catMap[c.slug] = c._id })

        // ── Products + Media + Variants
        await Promise.all([MediaModel.deleteMany({}), ProductModel.deleteMany({}), VariantModel.deleteMany({})])

        let productCount = 0
        for (const p of PRODUCTS) {
            const catId = catMap[p.cat]
            if (!catId) continue
            const vendorId = p.vk != null ? vendorDocs[p.vk]?._id ?? null : null
            const disc = Math.round(((p.mrp - p.sp) / p.mrp) * 100)
            const [media] = await MediaModel.insertMany([{ asset_id: `seed_${p.sku}`, public_id: `products/${p.slug}`, path: `products/${p.slug}`, thumbnail_url: p.thumb, secure_url: p.img, alt: p.name, title: p.name }])
            const product = await ProductModel.create({ name: p.name, slug: p.slug, category: catId, vendor: vendorId, mrp: p.mrp, sellingPrice: p.sp, discountPercentage: disc, media: [media._id], description: p.desc })
            await VariantModel.create({ product: product._id, color: p.color, size: p.size, mrp: p.mrp, sellingPrice: p.sp, discountPercentage: disc, sku: p.sku, media: [media._id] })
            productCount++
        }

        return response(true, 200, 'Seed complete', {
            seeded: { categories: cats.length, products: productCount, vendors: vendorDocs.length },
            credentials: {
                superadmin: { email: SUPERADMIN.email, password: SUPERADMIN.password, panel: '/superadmin/dashboard' },
                customer: { email: TEST_USER.email, password: TEST_USER.password },
                vendors: VENDORS_DATA.map((v, i) => ({ email: v.email, password: v.password, store: `/store/${v.storeSlug}`, panel: '/admin/dashboard', commissionRate: v.commissionRate }))
            }
        })
    } catch (error) {
        return catchError(error)
    }
}
