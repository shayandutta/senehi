'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const deals = [
    {
        name: 'Saree',
        slug: 'saree',
        discount: 'FLAT 30%-50% OFF',
        img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&h=650&fit=crop&q=80',
    },
    {
        name: 'Lehenga',
        slug: 'lehenga',
        discount: 'FLAT 40% OFF',
        img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=650&fit=crop&q=80',
    },
    {
        name: 'Kurties',
        slug: 'kurties',
        discount: 'FLAT 35% OFF',
        img: 'https://picsum.photos/seed/kurties-deal/500/650',
    },
    {
        name: 'Gown',
        slug: 'gown',
        discount: 'FLAT 30% OFF',
        img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&h=650&fit=crop&q=80',
    },
]

const StealTheDeal = () => {
    return (
        <section className='py-10'>
            {/* Title */}
            <p className='text-center text-sm font-black tracking-[0.25em] text-primary uppercase mb-6'>
                Steal the Deal
            </p>

            {/* Cards */}
            <div className='flex gap-4 px-6 lg:px-16 overflow-x-auto scrollbar-hide lg:overflow-visible'>
                {deals.map((deal) => (
                    <Link
                        key={deal.slug}
                        href={`${WEBSITE_SHOP}?category=${deal.slug}`}
                        className='relative overflow-hidden rounded-2xl group shrink-0 w-[42vw] sm:w-56 lg:flex-1 shadow-sm hover:shadow-md transition-shadow duration-300'
                        style={{ aspectRatio: '3/4' }}
                    >
                        <img
                            src={deal.img}
                            alt={deal.name}
                            className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-700'
                            onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.background = '#111' }}
                        />
                        {/* Bottom text overlay */}
                        <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-10 pb-4 px-4'>
                            <p className='text-white text-xs font-bold tracking-widest uppercase'>
                                {deal.name}
                            </p>
                            <p className='text-[#f0c040] text-sm font-black tracking-wide mt-0.5'>
                                {deal.discount}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    )
}

export default StealTheDeal
