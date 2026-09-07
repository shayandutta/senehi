import mongoose from "mongoose"
import dns from "node:dns"

// A local dev machine's resolver was dropping mongodb+srv SRV lookups; force a
// public resolver there. On Vercel the platform DNS is fine, and this call adds
// an extra hop on the cold connect, so skip it in production.
if (process.env.NODE_ENV !== "production") {
    dns.setServers(["1.1.1.1", "8.8.8.8"])
}

const MONGODB_URL = process.env.MONGODB_URI

let cached = global.mongoose
if (!cached) {
    cached = global.mongoose = { conn: null, promise: null }
}

export const connectDB = async () => {
    if (cached.conn) return cached.conn
    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URL, {
            dbName: "YT-NEXTJS-ECOMMERCE",
            bufferCommands: false,
            // keep the socket alive between invocations on a warm lambda
            maxPoolSize: 10,
            minPoolSize: 1,
            serverSelectionTimeoutMS: 8000,
            socketTimeoutMS: 45000,
            family: 4, // skip the IPv6 attempt on connect
        })
    }

    try {
        cached.conn = await cached.promise
    } catch (err) {
        cached.promise = null
        throw err
    }

    return cached.conn
}
