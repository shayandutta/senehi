/**
 * One-off migration: replace collection-wide unique indexes with
 * partial unique indexes scoped to live rows (deletedAt: null).
 * Safe to run multiple times.
 */
import fs from 'node:fs'
import mongoose from 'mongoose'

const env = Object.fromEntries(
    fs.readFileSync(new URL('../.env', import.meta.url), 'utf8')
        .split('\n')
        .filter(l => l && !l.startsWith('#') && l.includes('='))
        .map(l => {
            const i = l.indexOf('=')
            return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')]
        })
)

await mongoose.connect(env.MONGODB_URI, { dbName: 'YT-NEXTJS-ECOMMERCE' })
const db = mongoose.connection.db

const targets = [
    { coll: 'categories', fields: ['name', 'slug'] },
    { coll: 'products', fields: ['slug'] },
    { coll: 'productvariants', fields: ['sku'] },
    { coll: 'coupons', fields: ['code'] },
]

for (const { coll, fields } of targets) {
    const exists = await db.listCollections({ name: coll }).hasNext()
    if (!exists) { console.log(`skip ${coll} (does not exist)`); continue }

    const c = db.collection(coll)
    const current = await c.indexes()

    for (const field of fields) {
        const name = `${field}_1`
        const old = current.find(i => i.name === name)

        // drop the old full-collection unique index if it isn't already partial
        if (old && !old.partialFilterExpression) {
            await c.dropIndex(name)
            console.log(`${coll}: dropped old unique index ${name}`)
        }

        // (re)create as partial unique
        await c.createIndex(
            { [field]: 1 },
            { unique: true, partialFilterExpression: { deletedAt: null }, name }
        )
        console.log(`${coll}: ensured partial unique index ${name}`)
    }
}

await mongoose.disconnect()
console.log('done')
