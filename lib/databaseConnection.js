import mongoose from "mongoose";
import dns from "node:dns";

// Local DNS resolver drops SRV lookups intermittently (querySrv EREFUSED).
// Force a reliable public resolver for mongodb+srv:// resolution.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const MONGODB_URL = process.env.MONGODB_URI

let cached = global.mongoose

if (!cached) {
    cached = global.mongoose = {
        conn: null,
        promise: null,
    }
}

export const connectDB = async () => {
    if (cached.conn) return cached.conn;
    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URL, {
            dbName: 'YT-NEXTJS-ECOMMERCE',
            bufferCommands: false
        })
    }

    try {
        cached.conn = await cached.promise
    } catch (err) {
        // Drop the rejected promise so the next call retries instead of
        // reusing a permanently-failed connection.
        cached.promise = null
        throw err
    }

    return cached.conn
}