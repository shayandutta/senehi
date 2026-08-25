'use client'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

// Live categories for storefront navigation, each with a cover image =
// the first product image in that category (same as the homepage tiles).
export function useCategories() {
    return useQuery({
        queryKey: ['nav-categories'],
        queryFn: async () => {
            const { data } = await axios.get('/api/category/get-category')
            const all = Array.isArray(data?.data) ? data.data : []

            // categories are per-vendor now — dedupe by slug for the public nav
            const seen = new Set()
            const unique = all.filter(c => {
                if (!c.slug || seen.has(c.slug)) return false
                seen.add(c.slug)
                return true
            })

            const withImg = await Promise.all(unique.map(async (c) => {
                try {
                    const r = await axios.get(`/api/shop?category=${c.slug}&limit=1`)
                    return { name: c.name, slug: c.slug, img: r.data?.data?.products?.[0]?.media?.[0]?.secure_url || null }
                } catch {
                    return { name: c.name, slug: c.slug, img: null }
                }
            }))
            return withImg
        },
        staleTime: 10 * 60 * 1000,
    })
}
