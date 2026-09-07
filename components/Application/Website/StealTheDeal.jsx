'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

const DEALS = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai', discount: 'FLAT 28% OFF' },
    { name: 'Premium Handloom', slug: 'premium-handloom', discount: 'FLAT 18% OFF' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa', discount: 'FLAT 34% OFF' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts', discount: 'FLAT 27% OFF' },
]

const PLACEHOLDER = '/assets/images/img-placeholder.webp'

const DealCard = ({ deal }) => {
    const { data } = useQuery({
        queryKey: ['deal-product', deal.slug],
        queryFn: async () => {
            const { data } = await axios.get(`/api/shop?category=${deal.slug}&limit=1`)
            return data?.data?.products?.[0] || null
        },
        staleTime: 5 * 60 * 1000,
    })

    const img = data?.media?.[0]?.secure_url || PLACEHOLDER

    return (
        <Link
            href={`${WEBSITE_SHOP}?category=${deal.slug}`}
            className='relative overflow-hidden group shrink-0 w-[42vw] sm:w-56 lg:flex-1 shadow-sm hover:shadow-lg transition-shadow duration-300 rounded-xl'
            style={{ aspectRatio: '3/4' }}
        >
            <img
                src={img}
                alt={deal.name}
                className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-700'
                onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER }}
            />
            {/* Gradient overlay */}
            <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent' />
            {/* Text */}
            <div className='absolute bottom-0 left-0 right-0 pb-5 px-4'>
                <p className='text-white text-xs font-bold tracking-widest uppercase mb-1'>
                    {deal.name}
                </p>
                <p className='text-[#C9A543] text-sm font-black tracking-wide'>
                    {deal.discount}
                </p>
            </div>
        </Link>
    )
}

const StealTheDeal = () => {
    return (
        <section className='py-10 bg-white'>
            <p className='text-center text-sm font-black tracking-[0.25em] text-primary uppercase mb-6'>
                Steal the Deal
            </p>
            <div className='flex gap-4 px-4 lg:px-8 overflow-x-auto scrollbar-hide lg:overflow-visible'>
                {DEALS.map((deal) => (
                    <DealCard key={deal.slug} deal={deal} />
                ))}
            </div>
        </section>
    )
}

export default StealTheDeal
