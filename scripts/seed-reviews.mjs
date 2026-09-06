/**
 * Seed realistic customer reviews/ratings onto every existing product.
 * Idempotent: wipes previously seeded reviews (users on @seed.senehi.local)
 * and their users, then recreates.
 *
 *   node scripts/seed-reviews.mjs
 */
import mongoose from 'mongoose'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const env = {}
readFileSync(join(__dirname, '..', '.env'), 'utf-8').split('\n').forEach(line => {
    const t = line.trim()
    if (!t || t.startsWith('#')) return
    const eq = t.indexOf('=')
    if (eq === -1) return
    let v = t.slice(eq + 1).trim()
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1)
    env[t.slice(0, eq).trim()] = v
})
const MONGODB_URI = env.MONGODB_URI
if (!MONGODB_URI) { console.error('MONGODB_URI missing'); process.exit(1) }

const ObjectId = mongoose.Schema.Types.ObjectId
const userSchema = new mongoose.Schema({
    role: { type: String, default: 'user' },
    name: String, email: { type: String, unique: true }, password: String,
    authProvider: { type: String, default: 'local' },
    avatar: { url: String, public_id: String },
    isEmailVerified: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
}, { timestamps: true })
const productSchema = new mongoose.Schema({ name: String, slug: String, deletedAt: { type: Date, default: null } }, { timestamps: true })
const reviewSchema = new mongoose.Schema({
    product: ObjectId, user: ObjectId, rating: Number, title: String, review: String,
    deletedAt: { type: Date, default: null },
}, { timestamps: true })

const User = mongoose.models.User || mongoose.model('User', userSchema, 'users')
const Product = mongoose.models.Product || mongoose.model('Product', productSchema, 'products')
const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema, 'reviews')

const SEED_DOMAIN = '@seed.senehi.local'

const CUSTOMERS = [
    'Priya Sharma', 'Anjali Mehta', 'Sunita Rao', 'Rekha Verma', 'Nisha Gupta',
    'Deepika Nair', 'Kabita Das', 'Rituparna Bora', 'Meghna Saikia', 'Pooja Agarwal',
    'Lakshmi Iyer', 'Sneha Kalita', 'Ananya Choudhury', 'Trishna Hazarika', 'Bhaswati Gogoi',
    'Manasi Deka', 'Ishita Baruah', 'Aparajita Sen',
]

// review pools keyed by a substring of the product name
const POOLS = [
    {
        match: /gamusa/i,
        titles: ['Beautiful weave', 'Authentic Assamese gamusa', 'Perfect gift', 'Lovely craftsmanship', 'Exactly as shown'],
        reviews: [
            'The gamusa is woven so neatly and the red border is a rich, deep colour. Used it during Bihu and got many compliments.',
            'Soft cotton, clean finish, and the phulam motifs are delicate. Feels like the ones my grandmother used to keep.',
            'Ordered a set for family during Rongali Bihu. Everyone loved the quality and the weight of the fabric.',
            'Genuine handloom feel, no rough edges. The white is bright and the border threads are tight. Very happy.',
            'Great for gifting to guests. Packaging was neat and delivery was quicker than expected.',
        ],
    },
    {
        match: /mekhela|chador/i,
        titles: ['Stunning drape', 'Wore it to a wedding', 'Pure silk feel', 'Elegant and comfortable', 'Worth every rupee'],
        reviews: [
            'The Mekhela Chador drapes beautifully and the pleats hold well through the day. Wore it for my engagement and felt lovely.',
            'Rich texture, the motifs on the pallu are woven not printed. Colour is exactly like the photo. Highly recommend.',
            'Comfortable to wear for long hours at a function. The blouse piece matched perfectly. Excellent finishing.',
            'Bought this for my mother and she was thrilled. The silk has a soft sheen and the border work is very fine.',
            'Premium quality for the price. It photographs even better than it looks in person. Will buy again for Bihu.',
        ],
    },
    {
        match: /xorai/i,
        titles: ['Beautiful bell metal work', 'Great for the prayer room', 'Solid and well finished', 'Traditional and elegant', 'Perfect for gifting'],
        reviews: [
            'The xorai has lovely engraving and a good weight to it. Sits beautifully in our prayer corner.',
            'Authentic bell metal, no dents, clean polish. Used it to welcome guests during Bihu and it looked gorgeous.',
            'Gifted this to my in-laws for their anniversary. The craftsmanship is excellent and it came very well packed.',
            'Exactly the size described. The cover fits snugly and the base is stable. Very happy with the purchase.',
            'A proper traditional piece. You can tell it is handmade. Worth it for the detailing alone.',
        ],
    },
    {
        match: /./,
        titles: ['Loved it', 'Great quality', 'Would buy again', 'Very happy', 'Highly recommend'],
        reviews: [
            'Quality exceeded my expectations. Neat finishing and the colour is true to the pictures.',
            'Fast delivery and careful packaging. The product feels premium and authentic.',
            'Bought during a sale and it was fantastic value. Will definitely order from here again.',
            'Customer service was helpful when I had a question about sizing. The product itself is lovely.',
            'This is my second order and the quality has been consistent both times. Very satisfied.',
        ],
    },
]

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const poolFor = (name) => POOLS.find(p => p.match.test(name)) || POOLS[POOLS.length - 1]

async function run() {
    await mongoose.connect(MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE', bufferCommands: false })
    console.log('connected')

    // wipe previous seed
    const oldUsers = await User.find({ email: { $regex: SEED_DOMAIN.replace('.', '\\.') + '$' } }).select('_id').lean()
    const oldIds = oldUsers.map(u => u._id)
    if (oldIds.length) {
        const r = await Review.deleteMany({ user: { $in: oldIds } })
        await User.deleteMany({ _id: { $in: oldIds } })
        console.log(`cleared ${r.deletedCount} old reviews / ${oldIds.length} seed users`)
    }

    // recreate customer users
    const users = await User.insertMany(
        CUSTOMERS.map((name, i) => ({
            role: 'user',
            name,
            email: `customer${i + 1}${SEED_DOMAIN}`,
            authProvider: 'local',
            isEmailVerified: true,
        }))
    )
    console.log(`created ${users.length} customer users`)

    const products = await Product.find({ deletedAt: null }).select('_id name').lean()
    if (!products.length) { console.log('no products found — seed products first'); await mongoose.disconnect(); return }

    const docs = []
    for (const p of products) {
        const pool = poolFor(p.name)
        const count = 3 + Math.floor(Math.random() * 4) // 3..6
        const shuffled = [...users].sort(() => Math.random() - 0.5).slice(0, count)
        shuffled.forEach((u, k) => {
            docs.push({
                product: p._id,
                user: u._id,
                rating: Math.random() < 0.78 ? 5 : 4,
                title: pick(pool.titles),
                review: pick(pool.reviews),
                createdAt: new Date(Date.now() - (k * 3 + Math.floor(Math.random() * 20)) * 86400000),
            })
        })
    }

    await Review.insertMany(docs)
    console.log(`inserted ${docs.length} reviews across ${products.length} products`)

    await mongoose.disconnect()
    console.log('done')
}

run().catch(e => { console.error(e); process.exit(1) })
