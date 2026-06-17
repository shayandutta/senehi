'use client'
import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { GiRingingBell, GiRolledCloth, GiBasket, GiHoneycomb, GiBamboo, GiClothes } from 'react-icons/gi'
import { IoIosArrowForward } from 'react-icons/io'

const categories = [
    {
        name: 'Uncovered Xorai',
        slug: 'uncovered-xorai',
        img: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=500&fit=crop&q=80',
        Icon: GiRingingBell,
    },
    {
        name: 'Premium Handloom',
        slug: 'premium-handloom',
        img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&h=500&fit=crop&q=80',
        Icon: GiRolledCloth,
    },
    {
        name: 'Miniature Xorai',
        slug: 'miniature-xorai',
        img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=500&fit=crop&q=80',
        Icon: GiRingingBell,
    },
    {
        name: 'Budget Gamusa',
        slug: 'budget-gamusa',
        img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=500&h=500&fit=crop&q=80',
        Icon: GiClothes,
    },
    {
        name: 'Bihu and Gifts',
        slug: 'bihu-and-gifts',
        img: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=500&h=500&fit=crop&q=80',
        Icon: GiHoneycomb,
    },
    {
        name: 'Bell Metal Crafts',
        slug: 'bell-metal-crafts',
        img: 'https://images.unsplash.com/photo-1609862400820-a9cf1eeafc81?w=500&h=500&fit=crop&q=80',
        Icon: GiBasket,
    },
]

const Tile = ({ cat }) => {
    const { Icon } = cat
    return (
        <Link href={`${WEBSITE_SHOP}?category=${cat.slug}`} className='group flex flex-col items-center gap-2'>
            {/* Square image with icon badge */}
            <div className='relative w-full' style={{ paddingBottom: '100%' }}>
                <div className='absolute inset-0 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow duration-300'>
                    <img
                        src={cat.img}
                        alt={cat.name}
                        className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                        onError={e => { e.target.src = '/assets/images/img-placeholder.webp' }}
                    />
                    {/* Subtle dark gradient at bottom for icon contrast */}
                    <div className='absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent' />
                </div>
                {/* Icon badge — bottom center, overlapping image */}
                <div className='absolute -bottom-4 left-1/2 -translate-x-1/2 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 z-10'>
                    <Icon size={17} style={{ color: '#7B1D1D' }} />
                </div>
            </div>

            {/* Text */}
            <div className='mt-5 text-center'>
                <p className='text-[13px] font-semibold text-gray-800 group-hover:text-[#7B1D1D] transition-colors leading-snug'>
                    {cat.name}
                </p>
                <p className='text-[11px] text-gray-500 flex items-center justify-center gap-0.5 mt-0.5 group-hover:text-[#7B1D1D] transition-colors'>
                    Explore Collection <IoIosArrowForward size={11} />
                </p>
            </div>
        </Link>
    )
}

const CategoryCircles = () => {
    return (
        <section className='bg-white px-4 lg:px-8 py-8'>
            {/* Desktop: 6-col grid */}
            <div className='hidden lg:grid grid-cols-6 gap-6'>
                {categories.map(cat => <Tile key={cat.slug} cat={cat} />)}
            </div>

            {/* Mobile: horizontal scroll */}
            <div className='lg:hidden overflow-x-auto scrollbar-hide -mx-4 px-4'>
                <div className='flex gap-4 pb-2' style={{ width: 'max-content' }}>
                    {categories.map(cat => (
                        <Link
                            key={cat.slug}
                            href={`${WEBSITE_SHOP}?category=${cat.slug}`}
                            className='group flex flex-col items-center gap-2'
                            style={{ width: 110 }}
                        >
                            <div className='relative' style={{ width: 110, paddingBottom: 110 }}>
                                <div className='absolute inset-0 rounded-xl overflow-hidden shadow-sm'>
                                    <img
                                        src={cat.img}
                                        alt={cat.name}
                                        className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                                        onError={e => { e.target.src = '/assets/images/img-placeholder.webp' }}
                                    />
                                </div>
                                <div className='absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow border border-gray-100 z-10'>
                                    <cat.Icon size={14} style={{ color: '#7B1D1D' }} />
                                </div>
                            </div>
                            <div className='mt-5 text-center'>
                                <p className='text-[11px] font-semibold text-gray-800'>{cat.name}</p>
                                <p className='text-[10px] text-gray-500 flex items-center justify-center gap-0.5 mt-0.5'>
                                    Explore <IoIosArrowForward size={9} />
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default CategoryCircles
