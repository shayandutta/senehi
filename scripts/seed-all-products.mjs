import mongoose from 'mongoose'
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

const categorySchema = new mongoose.Schema({ name: String, slug: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const mediaSchema = new mongoose.Schema({ asset_id: String, public_id: String, path: String, thumbnail_url: String, secure_url: String, alt: String, title: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const productSchema = new mongoose.Schema({ name: String, slug: String, category: mongoose.Schema.Types.ObjectId, mrp: Number, sellingPrice: Number, discountPercentage: Number, media: [mongoose.Schema.Types.ObjectId], description: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const variantSchema = new mongoose.Schema({ product: mongoose.Schema.Types.ObjectId, color: String, size: String, mrp: Number, sellingPrice: Number, discountPercentage: Number, sku: String, media: [mongoose.Schema.Types.ObjectId], deletedAt: { type: Date, default: null } }, { timestamps: true })

const Category = mongoose.model('Category', categorySchema, 'categories')
const Media = mongoose.model('Media', mediaSchema, 'medias')
const Product = mongoose.model('Product', productSchema, 'products')
const Variant = mongoose.model('ProductVariant', variantSchema, 'productvariants')

const img = (id, w = 600, h = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=80`
const thumb = (id) => `https://images.unsplash.com/photo-${id}?w=200&h=200&fit=crop&q=80`
const pimg = (seed, w = 600, h = 800) => `https://picsum.photos/seed/${seed}/${w}/${h}`
const pthumb = (seed) => `https://picsum.photos/seed/${seed}/200/200`

const PRODUCTS = [
    // ── UNCOVERED XORAI ──────────────────────────────────────────────────────
    {
        cat: 'uncovered-xorai', sku: 'XOR001',
        name: 'Traditional Uncovered Xorai',
        slug: 'traditional-uncovered-xorai',
        mrp: 1800, sp: 1299, color: 'Gold', size: 'Medium',
        img: img('1578662996442-48f60103fc96'), thumb: thumb('1578662996442-48f60103fc96'),
        desc: '<p>A beautifully handcrafted traditional Assamese Xorai (Sorai) made by skilled bell metal artisans. Used in religious ceremonies and as a ceremonial offering tray. Each piece is unique and reflects the rich heritage of Assam.</p>',
    },
    {
        cat: 'uncovered-xorai', sku: 'XOR002',
        name: 'Large Ceremonial Brass Xorai',
        slug: 'large-ceremonial-brass-xorai',
        mrp: 3200, sp: 2499, color: 'Antique Gold', size: 'Large',
        img: img('1558618666-fcd25c85cd64'), thumb: thumb('1558618666-fcd25c85cd64'),
        desc: '<p>An impressive large-sized ceremonial Xorai crafted from premium bell metal. Ideal for temple offerings, puja ceremonies, and gifting. The intricate engravings on the sides reflect traditional Assamese motifs.</p>',
    },
    {
        cat: 'uncovered-xorai', sku: 'XOR003',
        name: 'Engraved Xorai with Stand',
        slug: 'engraved-xorai-with-stand',
        mrp: 2500, sp: 1899, color: 'Bronze', size: 'Medium',
        img: pimg('xorai-engraved'), thumb: pthumb('xorai-engraved'),
        desc: '<p>An elegantly engraved Xorai complete with a matching stand. The fine floral engravings are hand-done by master craftsmen of Sarthebari. A prized possession and a thoughtful gift for any occasion.</p>',
    },
    {
        cat: 'uncovered-xorai', sku: 'XOR004',
        name: 'Wedding Special Xorai Set',
        slug: 'wedding-special-xorai-set',
        mrp: 4500, sp: 3499, color: 'Gold', size: 'Set of 2',
        img: pimg('xorai-wedding'), thumb: pthumb('xorai-wedding'),
        desc: '<p>A premium pair of Xorais specially crafted for weddings and auspicious occasions. Comes in a gift-ready box. These are traditionally exchanged during Assamese weddings as a symbol of respect and prosperity.</p>',
    },
    {
        cat: 'uncovered-xorai', sku: 'XOR005',
        name: 'Small Puja Xorai',
        slug: 'small-puja-xorai',
        mrp: 950, sp: 699, color: 'Bright Gold', size: 'Small',
        img: pimg('xorai-small-puja'), thumb: pthumb('xorai-small-puja'),
        desc: '<p>A compact and affordable Xorai perfect for daily puja use. Lightweight yet beautifully crafted. Ideal for home shrines, gifting, or festival offerings. Made by traditional artisans using age-old techniques.</p>',
    },
    {
        cat: 'uncovered-xorai', sku: 'XOR006',
        name: 'Antique Finish Decorative Xorai',
        slug: 'antique-finish-decorative-xorai',
        mrp: 2800, sp: 2199, color: 'Antique Bronze', size: 'Medium',
        img: pimg('xorai-antique'), thumb: pthumb('xorai-antique'),
        desc: '<p>A stunning Xorai with a specially treated antique finish that gives it a timeless, aged look. Hand-polished and engraved. Perfect as a home décor piece or a collector\'s item showcasing Assam\'s bell metal heritage.</p>',
    },

    // ── PREMIUM HANDLOOM ──────────────────────────────────────────────────────
    {
        cat: 'premium-handloom', sku: 'HND001',
        name: 'Assam Muga Silk Mekhela Chador',
        slug: 'assam-muga-silk-mekhela-chador',
        mrp: 8500, sp: 6999, color: 'Natural Gold', size: 'Free Size',
        img: img('1583391733956-3750e0ff4e8b'), thumb: thumb('1583391733956-3750e0ff4e8b'),
        desc: '<p>Premium Assam Muga silk Mekhela Chador handwoven on traditional looms. Muga silk is native to Assam and known for its natural golden sheen that only gets richer over time. A timeless heirloom piece.</p>',
    },
    {
        cat: 'premium-handloom', sku: 'HND002',
        name: 'Eri Silk Mekhela Chador',
        slug: 'eri-silk-mekhela-chador',
        mrp: 5500, sp: 4299, color: 'Ivory White', size: 'Free Size',
        img: img('1529626455594-4ff0802cfb7e'), thumb: thumb('1529626455594-4ff0802cfb7e'),
        desc: '<p>Soft and warm Eri silk Mekhela Chador handwoven by skilled weavers. Eri silk is known as "Ahimsa silk" as it is produced without harming the silkworm. A sustainable, ethical, and luxurious choice.</p>',
    },
    {
        cat: 'premium-handloom', sku: 'HND003',
        name: 'Pat Silk Designer Mekhela',
        slug: 'pat-silk-designer-mekhela',
        mrp: 12000, sp: 9499, color: 'Deep Red', size: 'Free Size',
        img: img('1610030469983-98e550d6193c'), thumb: thumb('1610030469983-98e550d6193c'),
        desc: '<p>An exquisite Pat silk Mekhela Chador with intricate traditional motifs woven in gold zari thread. Perfect for festivals, weddings, and cultural events. Each piece takes 2-3 weeks to weave by hand.</p>',
    },
    {
        cat: 'premium-handloom', sku: 'HND004',
        name: 'Cotton Handloom Mekhela Set',
        slug: 'cotton-handloom-mekhela-set',
        mrp: 2800, sp: 1999, color: 'Multicolor', size: 'Free Size',
        img: pimg('handloom-cotton'), thumb: pthumb('handloom-cotton'),
        desc: '<p>A comfortable and vibrant cotton Mekhela Chador handwoven with traditional geometric patterns. Perfect for daily wear, casual outings, and summer festivals. Machine washable and easy to drape.</p>',
    },
    {
        cat: 'premium-handloom', sku: 'HND005',
        name: 'Muga Silk Dupatta',
        slug: 'muga-silk-dupatta',
        mrp: 3200, sp: 2499, color: 'Golden', size: 'Free Size',
        img: pimg('muga-dupatta'), thumb: pthumb('muga-dupatta'),
        desc: '<p>A lightweight Muga silk dupatta with delicate woven border. Its natural golden lustre makes it a perfect complement to any ethnic outfit. Sourced directly from weavers of Sualkuchi, the "Manchester of Assam".</p>',
    },
    {
        cat: 'premium-handloom', sku: 'HND006',
        name: 'Bihu Special Silk Chador',
        slug: 'bihu-special-silk-chador',
        mrp: 6500, sp: 4999, color: 'Crimson Red', size: 'Free Size',
        img: pimg('bihu-silk'), thumb: pthumb('bihu-silk'),
        desc: '<p>A festive silk Chador crafted especially for Bihu celebrations. Woven with traditional Assamese motifs like kingkhap, serekapur, and dhaan-sorisha. The vivid crimson border is a hallmark of Bihu attire.</p>',
    },
    {
        cat: 'premium-handloom', sku: 'HND007',
        name: 'Jonbiri Cotton Mekhela',
        slug: 'jonbiri-cotton-mekhela',
        mrp: 1800, sp: 1299, color: 'Light Blue', size: 'Free Size',
        img: pimg('jonbiri-mekhela'), thumb: pthumb('jonbiri-mekhela'),
        desc: '<p>A beautiful Jonbiri (moonflower) pattern cotton Mekhela handwoven in Sualkuchi. The Jonbiri motif is one of the most iconic Assamese weaving patterns, symbolizing beauty and tradition.</p>',
    },

    // ── MINIATURE XORAI ───────────────────────────────────────────────────────
    {
        cat: 'miniature-xorai', sku: 'MXR001',
        name: 'Miniature Decorative Xorai',
        slug: 'miniature-decorative-xorai',
        mrp: 650, sp: 449, color: 'Gold', size: 'Mini',
        img: img('1609862400820-a9cf1eeafc81'), thumb: thumb('1609862400820-a9cf1eeafc81'),
        desc: '<p>A charming miniature Xorai perfect for home décor, office desks, or as a souvenir. Handcrafted from bell metal with fine detailing. A beautiful reminder of Assamese heritage and artisanal skill.</p>',
    },
    {
        cat: 'miniature-xorai', sku: 'MXR002',
        name: 'Mini Xorai Gift Set of 3',
        slug: 'mini-xorai-gift-set-of-3',
        mrp: 1800, sp: 1299, color: 'Antique Gold', size: 'Set of 3',
        img: pimg('mini-xorai-set'), thumb: pthumb('mini-xorai-set'),
        desc: '<p>A lovely set of 3 miniature Xorais in graduating sizes. Perfect as a gift set, wedding favour, or home accent. Each Xorai is individually hand-polished and comes in a traditional wooden box.</p>',
    },
    {
        cat: 'miniature-xorai', sku: 'MXR003',
        name: 'Collectible Mini Brass Xorai',
        slug: 'collectible-mini-brass-xorai',
        mrp: 850, sp: 599, color: 'Bright Brass', size: 'Mini',
        img: pimg('mini-brass-xorai'), thumb: pthumb('mini-brass-xorai'),
        desc: '<p>A collectible miniature Xorai with intricate Assamese motifs engraved around the rim. Makes for a wonderful collector\'s piece and a meaningful gift for anyone who appreciates traditional Indian craftsmanship.</p>',
    },
    {
        cat: 'miniature-xorai', sku: 'MXR004',
        name: 'Table Decor Mini Xorai with Peacock',
        slug: 'table-decor-mini-xorai-peacock',
        mrp: 1200, sp: 899, color: 'Gold & Green', size: 'Small',
        img: pimg('mini-xorai-peacock'), thumb: pthumb('mini-xorai-peacock'),
        desc: '<p>A stunning mini Xorai decorated with a handcrafted peacock on the lid. The peacock is a symbol of beauty and grace in Assamese culture. A unique centrepiece that brings elegance to any space.</p>',
    },
    {
        cat: 'miniature-xorai', sku: 'MXR005',
        name: 'Petit Xorai Souvenir',
        slug: 'petit-xorai-souvenir',
        mrp: 450, sp: 299, color: 'Gold', size: 'Tiny',
        img: pimg('petit-xorai'), thumb: pthumb('petit-xorai'),
        desc: '<p>The most compact version of the traditional Assamese Xorai. Perfect as a keychain charm, bag pendant, or souvenir. A tiny yet beautiful token of Assamese identity and culture.</p>',
    },
    {
        cat: 'miniature-xorai', sku: 'MXR006',
        name: 'Wedding Favour Mini Xorai',
        slug: 'wedding-favour-mini-xorai',
        mrp: 980, sp: 749, color: 'Rose Gold', size: 'Mini',
        img: pimg('wedding-mini-xorai'), thumb: pthumb('wedding-mini-xorai'),
        desc: '<p>A rose-gold tinted miniature Xorai ideal for wedding favours and return gifts. Order in bulk for auspicious occasions. Each piece is carefully polished to a mirror shine and tied with a traditional red thread.</p>',
    },

    // ── BUDGET GAMUSA ─────────────────────────────────────────────────────────
    {
        cat: 'budget-gamusa', sku: 'GAM001',
        name: 'Traditional Assam Gamusa',
        slug: 'traditional-assam-gamusa',
        mrp: 450, sp: 299, color: 'Red & White', size: 'Standard',
        img: img('1567013127542-490d757e51fc'), thumb: thumb('1567013127542-490d757e51fc'),
        desc: '<p>The iconic Assamese Gamusa — a hand-woven cotton cloth with traditional red border patterns. An essential part of Assamese culture, used in ceremonies, as a gift of respect, and during Bihu celebrations.</p>',
    },
    {
        cat: 'budget-gamusa', sku: 'GAM002',
        name: 'Bihu Special Premium Gamusa',
        slug: 'bihu-special-premium-gamusa',
        mrp: 750, sp: 549, color: 'Red & White', size: 'Large',
        img: pimg('gamusa-bihu'), thumb: pthumb('gamusa-bihu'),
        desc: '<p>A premium quality Gamusa handwoven especially for Bihu. The vibrant red border is wider and more intricate than standard Gamusas. Used to honour guests, elders, and artisans during Bihu celebrations. A must-have for every Assamese home.</p>',
    },
    {
        cat: 'budget-gamusa', sku: 'GAM003',
        name: 'Embroidered Decorative Gamusa',
        slug: 'embroidered-decorative-gamusa',
        mrp: 950, sp: 699, color: 'Red White Gold', size: 'Standard',
        img: pimg('gamusa-embroidered'), thumb: pthumb('gamusa-embroidered'),
        desc: '<p>A decorative Gamusa enhanced with hand embroidery of traditional Assamese motifs — elephants, one-horned rhinos, and floral patterns. A premium version of the classic Gamusa, perfect as a gift or wall hanging.</p>',
    },
    {
        cat: 'budget-gamusa', sku: 'GAM004',
        name: 'Gamusa Gift Pack of 3',
        slug: 'gamusa-gift-pack-of-3',
        mrp: 1200, sp: 849, color: 'Red & White', size: 'Pack of 3',
        img: pimg('gamusa-pack'), thumb: pthumb('gamusa-pack'),
        desc: '<p>A thoughtfully curated pack of 3 traditional Gamusas. Perfect for gifting during Bihu, weddings, and auspicious occasions. Comes in a traditional Assamese fabric pouch. Value for money without compromising on quality.</p>',
    },
    {
        cat: 'budget-gamusa', sku: 'GAM005',
        name: 'Japi Motif Gamusa',
        slug: 'japi-motif-gamusa',
        mrp: 650, sp: 449, color: 'Red White Green', size: 'Standard',
        img: pimg('gamusa-japi'), thumb: pthumb('gamusa-japi'),
        desc: '<p>A unique Gamusa featuring the iconic Japi (traditional Assamese hat) motif woven into the border. A celebration of Assamese identity, combining two of the most powerful cultural symbols of Assam in one piece.</p>',
    },
    {
        cat: 'budget-gamusa', sku: 'GAM006',
        name: 'Handwoven Cotton Gamusa Bulk Pack',
        slug: 'handwoven-cotton-gamusa-bulk',
        mrp: 2000, sp: 1399, color: 'Red & White', size: 'Pack of 6',
        img: pimg('gamusa-bulk'), thumb: pthumb('gamusa-bulk'),
        desc: '<p>A bulk pack of 6 handwoven cotton Gamusas, perfect for events, ceremonies, or retail. Made from soft, durable cotton with the traditional red border. Ideal for organisations, schools, and cultural institutions.</p>',
    },

    // ── BIHU AND GIFTS ────────────────────────────────────────────────────────
    {
        cat: 'bihu-and-gifts', sku: 'BHG001',
        name: 'Assam Heritage Gift Hamper',
        slug: 'assam-heritage-gift-hamper',
        mrp: 2500, sp: 1999, color: 'Multi', size: 'Standard',
        img: img('1558642452-9d2a7deb7f62'), thumb: thumb('1558642452-9d2a7deb7f62'),
        desc: '<p>A curated gift hamper celebrating the flavours and crafts of Assam. Includes organic Assam honey, premium Assam tea, a traditional Gamusa, and a miniature Xorai. The perfect gift for anyone who loves authentic Assam.</p>',
    },
    {
        cat: 'bihu-and-gifts', sku: 'BHG002',
        name: 'Bihu Celebration Box',
        slug: 'bihu-celebration-box',
        mrp: 1800, sp: 1399, color: 'Multi', size: 'Medium Box',
        img: pimg('bihu-box'), thumb: pthumb('bihu-box'),
        desc: '<p>Ring in the Bihu spirit with this specially curated celebration box. Contains a Bihu Gamusa, handmade laddoos, artisan candles, and festive packaging. Makes an unforgettable gift for loved ones near and far.</p>',
    },
    {
        cat: 'bihu-and-gifts', sku: 'BHG003',
        name: 'Organic Assam Honey Gift Set',
        slug: 'organic-assam-honey-gift-set',
        mrp: 1200, sp: 899, color: 'Amber', size: 'Set of 2',
        img: pimg('honey-gift'), thumb: pthumb('honey-gift'),
        desc: '<p>Pure, raw organic honey sourced from the forests of Assam. Packed in two premium glass jars — one floral honey and one forest honey. No additives, no preservatives. A healthy and delightful gift straight from nature.</p>',
    },
    {
        cat: 'bihu-and-gifts', sku: 'BHG004',
        name: 'Premium Assam Tea Gift Box',
        slug: 'premium-assam-tea-gift-box',
        mrp: 950, sp: 699, color: 'Brown', size: 'Gift Box',
        img: pimg('assam-tea-gift'), thumb: pthumb('assam-tea-gift'),
        desc: '<p>A beautifully packaged gift box of premium first-flush Assam tea. Single-estate, hand-picked leaves with the signature bold malty flavour. Perfect for tea lovers and a wonderful way to share the taste of Assam with the world.</p>',
    },
    {
        cat: 'bihu-and-gifts', sku: 'BHG005',
        name: 'Artisan Craft Gift Bundle',
        slug: 'artisan-craft-gift-bundle',
        mrp: 3200, sp: 2499, color: 'Multi', size: 'Large Box',
        img: pimg('artisan-bundle'), thumb: pthumb('artisan-bundle'),
        desc: '<p>A generous bundle of Assamese artisan products including a miniature Xorai, a handloom silk scarf, a Gamusa, and artisan honey. Each item is sourced directly from local craftsmen and farmers. A gift that gives back to the community.</p>',
    },
    {
        cat: 'bihu-and-gifts', sku: 'BHG006',
        name: 'Senehi Bihu Special Combo',
        slug: 'senehi-bihu-special-combo',
        mrp: 4500, sp: 3499, color: 'Multi', size: 'Premium Box',
        img: pimg('senehi-bihu-combo'), thumb: pthumb('senehi-bihu-combo'),
        desc: '<p>The ultimate Bihu gift — a premium Senehi box featuring our best-selling products: Muga silk dupatta, engraved mini Xorai, Bihu Gamusa, artisan honey, and Assam tea. Elegantly gift-wrapped and ready to delight.</p>',
    },

    // ── BELL METAL CRAFTS ─────────────────────────────────────────────────────
    {
        cat: 'bell-metal-crafts', sku: 'BEL001',
        name: 'Handcrafted Bell Metal Bowl Set',
        slug: 'handcrafted-bell-metal-bowl-set',
        mrp: 2200, sp: 1599, color: 'Bronze', size: 'Set of 2',
        img: img('1609862400820-a9cf1eeafc81'), thumb: thumb('1609862400820-a9cf1eeafc81'),
        desc: '<p>Exquisite bell metal bowl set handcrafted by master artisans of Sarthebari, Assam. Bell metal (Kansa) craft is a 500-year-old tradition of Assam. Perfect for daily use or as a decorative collectible.</p>',
    },
    {
        cat: 'bell-metal-crafts', sku: 'BEL002',
        name: 'Kansa Dinner Thali Set',
        slug: 'kansa-dinner-thali-set',
        mrp: 4500, sp: 3299, color: 'Bronze', size: 'Full Set',
        img: img('1578662996442-48f60103fc96'), thumb: thumb('1578662996442-48f60103fc96'),
        desc: '<p>A complete Kansa (bell metal) dinner set including a large Thali, 4 katoris, and a glass. Kansa is an Ayurvedic metal known for its health benefits — it is antimicrobial and enhances the taste of food. A treasured heirloom.</p>',
    },
    {
        cat: 'bell-metal-crafts', sku: 'BEL003',
        name: 'Bell Metal Water Jug',
        slug: 'bell-metal-water-jug',
        mrp: 1800, sp: 1299, color: 'Antique Bronze', size: 'Medium',
        img: pimg('bell-metal-jug'), thumb: pthumb('bell-metal-jug'),
        desc: '<p>A beautifully crafted bell metal water jug with a traditional Assamese pattern engraved on its body. Storing water in Kansa is said to have numerous health benefits in Ayurveda. Both functional and decorative.</p>',
    },
    {
        cat: 'bell-metal-crafts', sku: 'BEL004',
        name: 'Decorative Bell Metal Flower Vase',
        slug: 'decorative-bell-metal-flower-vase',
        mrp: 2800, sp: 2099, color: 'Gold Bronze', size: 'Large',
        img: pimg('bell-metal-vase'), thumb: pthumb('bell-metal-vase'),
        desc: '<p>An ornate bell metal flower vase with hand-etched floral patterns and traditional Assamese geometrical borders. A stunning centrepiece that adds a touch of cultural elegance to any living space or office.</p>',
    },
    {
        cat: 'bell-metal-crafts', sku: 'BEL005',
        name: 'Kansa Drinking Glass Set',
        slug: 'kansa-drinking-glass-set',
        mrp: 1500, sp: 1099, color: 'Bronze', size: 'Set of 4',
        img: pimg('kansa-glasses'), thumb: pthumb('kansa-glasses'),
        desc: '<p>A set of 4 traditional Kansa drinking glasses. Drinking water from Kansa glasses is an ancient Ayurvedic practice believed to balance the three doshas and boost immunity. Handmade in Sarthebari, Assam.</p>',
    },
    {
        cat: 'bell-metal-crafts', sku: 'BEL006',
        name: 'Bell Metal Puja Lamp (Diya)',
        slug: 'bell-metal-puja-lamp',
        mrp: 950, sp: 699, color: 'Gold', size: 'Standard',
        img: pimg('bell-metal-diya'), thumb: pthumb('bell-metal-diya'),
        desc: '<p>A traditional Assamese bell metal puja lamp (Saaki) used in daily religious rituals. Handcrafted with a beautiful peacock motif base. Lights up the puja room with a warm glow and fills the space with a sense of sacred tradition.</p>',
    },
    {
        cat: 'bell-metal-crafts', sku: 'BEL007',
        name: 'Tribal Pattern Kansa Bowl',
        slug: 'tribal-pattern-kansa-bowl',
        mrp: 1200, sp: 899, color: 'Dark Bronze', size: 'Medium',
        img: pimg('tribal-kansa'), thumb: pthumb('tribal-kansa'),
        desc: '<p>A distinctive Kansa bowl featuring tribal patterns inspired by the indigenous art of Assam. Each bowl is unique, made by a different artisan, ensuring that no two pieces are exactly alike. A collector\'s item and a functional art piece.</p>',
    },
]

async function seed() {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('Connected.\n')

    // Get category map
    const cats = await Category.find({ deletedAt: null }).lean()
    const catMap = {}
    cats.forEach(c => { catMap[c.slug] = c._id })
    console.log('Categories:', Object.keys(catMap).join(', '), '\n')

    // Clear old products/media/variants
    console.log('Clearing existing products, media, variants...')
    await Promise.all([
        Media.deleteMany({}),
        Product.deleteMany({}),
        Variant.deleteMany({}),
    ])
    console.log('Cleared.\n')

    // Insert all products
    let count = 0
    for (const p of PRODUCTS) {
        const catId = catMap[p.cat]
        if (!catId) { console.warn(`  ⚠ Category not found: ${p.cat}`); continue }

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

        console.log(`  ✓ [${p.cat}] ${p.name}`)
        count++
    }

    console.log(`\n✅ ${count} products seeded across ${Object.keys(catMap).length} categories.`)
    await mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
