'use client'
import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const categories = [
    { name: 'Saree', slug: 'saree', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&h=400&fit=crop&q=80' },
    { name: 'Lehenga', slug: 'lehenga', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=400&fit=crop&q=80' },
    { name: 'Gown', slug: 'gown', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=400&fit=crop&q=80' },
    { name: 'Salwar Suit', slug: 'salwar-suit', img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=300&h=400&fit=crop&q=80' },
    { name: 'Kurties', slug: 'kurties', img: 'https://picsum.photos/seed/kurties-cat/300/400' },
    { name: 'Plazzo', slug: 'plazzo', img: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=300&h=400&fit=crop&q=80' },
]

const Star = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#c9a84c" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
    </svg>
)

const SpecialCard = ({ label, href, w = 120, h = 160 }) => (
    <Link href={href} className='flex flex-col items-center gap-2 shrink-0 group'>
        <div
            className='relative flex items-center justify-center overflow-hidden shadow-md group-hover:shadow-lg transition-shadow'
            style={{ width: w, height: h, borderRadius: 14, background: 'oklch(0.34 0.165 18)' }}
        >
            {/* Corner stars */}
            <span className='absolute top-2 left-2'><Star /></span>
            <span className='absolute top-2 right-2'><Star /></span>
            <span className='absolute bottom-2 left-2'><Star /></span>
            <span className='absolute bottom-2 right-2'><Star /></span>
            <span className='text-white font-black text-xl tracking-widest text-center leading-tight px-2'>
                {label}
            </span>
        </div>
        <span className='text-[11px] font-semibold tracking-widest uppercase text-gray-600 text-center'>
            {label === 'SALE' ? 'Sale' : 'New Arrival'}
        </span>
    </Link>
)

const CategoryCircles = () => {
    return (
        <section className='py-6'>
            {/* Desktop: stretch edge to edge */}
            <div className='hidden lg:flex justify-between items-start px-10'>
                <SpecialCard label='SALE' href={`${WEBSITE_SHOP}?sale=true`} w={140} h={185} />
                {categories.map(cat => (
                    <Link key={cat.slug} href={`${WEBSITE_SHOP}?category=${cat.slug}`} className='flex flex-col items-center gap-2 group'>
                        <div
                            className='overflow-hidden shadow-md group-hover:shadow-lg transition-all group-hover:scale-[1.03] duration-300'
                            style={{ width: 140, height: 185, borderRadius: 16 }}
                        >
                            <img src={cat.img} alt={cat.name} className='w-full h-full object-cover' onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.background = '#111' }} />
                        </div>
                        <span className='text-[11px] font-semibold tracking-widest uppercase text-gray-600 text-center max-w-[130px]'>
                            {cat.name}
                        </span>
                    </Link>
                ))}
                <SpecialCard label='NEW ARRIVAL' href={`${WEBSITE_SHOP}`} w={140} h={185} />
            </div>

            {/* Mobile: horizontal scroll */}
            <div className='lg:hidden overflow-x-auto scrollbar-hide px-4'>
                <div className='flex gap-3 pb-2' style={{ width: 'max-content' }}>
                    <SpecialCard label='SALE' href={`${WEBSITE_SHOP}?sale=true`} w={100} h={135} />
                    {categories.map(cat => (
                        <Link key={cat.slug} href={`${WEBSITE_SHOP}?category=${cat.slug}`} className='flex flex-col items-center gap-2 group'>
                            <div
                                className='overflow-hidden shadow-md'
                                style={{ width: 100, height: 135, borderRadius: 12 }}
                            >
                                <img src={cat.img} alt={cat.name} className='w-full h-full object-cover' onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.background = '#111' }} />
                            </div>
                            <span className='text-[10px] font-semibold tracking-wider uppercase text-gray-600 text-center max-w-[90px]'>
                                {cat.name}
                            </span>
                        </Link>
                    ))}
                    <SpecialCard label='NEW ARRIVAL' href={`${WEBSITE_SHOP}`} w={100} h={135} />
                </div>
            </div>
        </section>
    )
}

export default CategoryCircles
