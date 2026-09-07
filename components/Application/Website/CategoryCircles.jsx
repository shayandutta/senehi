'use client'
import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { GiRingingBell, GiRolledCloth, GiBasket, GiHoneycomb, GiClothes } from 'react-icons/gi'
import { IoIosArrowForward } from 'react-icons/io'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

const CATEGORIES = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai', Icon: GiRingingBell },
    { name: 'Premium Handloom', slug: 'premium-handloom', Icon: GiRolledCloth },
    { name: 'Budget Gamusa', slug: 'budget-gamusa', Icon: GiClothes },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts', Icon: GiHoneycomb },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts', Icon: GiBasket },
]

const PLACEHOLDER = '/assets/images/img-placeholder.webp'

const Tile = ({ cat, img }) => {
    const { Icon } = cat
    return (
        <Link href={`/category/${cat.slug}`} className='group flex flex-col items-center gap-2'>
            <div className='relative w-full' style={{ paddingBottom: '100%' }}>
                <div className='absolute inset-0 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow duration-300'>
                    <img
                        src={img || PLACEHOLDER}
                        alt={cat.name}
                        className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                        onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER }}
                    />
                    <div className='absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent' />
                </div>
                <div className='absolute -bottom-4 left-1/2 -translate-x-1/2 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 z-10'>
                    <Icon size={17} style={{ color: '#C9A543' }} />
                </div>
            </div>

            <div className='mt-5 text-center'>
                <p className='text-[13px] font-semibold text-gray-800 group-hover:text-[#C9A543] transition-colors leading-snug'>
                    {cat.name}
                </p>
                <p className='text-[11px] text-gray-500 flex items-center justify-center gap-0.5 mt-0.5 group-hover:text-[#C9A543] transition-colors'>
                    Explore Collection <IoIosArrowForward size={11} />
                </p>
            </div>
        </Link>
    )
}

const MobileTile = ({ cat, img }) => (
    <Link
        href={`${WEBSITE_SHOP}?category=${cat.slug}`}
        className='group flex flex-col items-center gap-2'
        style={{ width: 110 }}
    >
        <div className='relative' style={{ width: 110, paddingBottom: 110 }}>
            <div className='absolute inset-0 rounded-xl overflow-hidden shadow-sm'>
                <img
                    src={img || PLACEHOLDER}
                    alt={cat.name}
                    className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                    onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER }}
                />
            </div>
            <div className='absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow border border-gray-100 z-10'>
                <cat.Icon size={14} style={{ color: '#C9A543' }} />
            </div>
        </div>
        <div className='mt-5 text-center'>
            <p className='text-[11px] font-semibold text-gray-800'>{cat.name}</p>
            <p className='text-[10px] text-gray-500 flex items-center justify-center gap-0.5 mt-0.5'>
                Explore <IoIosArrowForward size={9} />
            </p>
        </div>
    </Link>
)

const CategoryCircles = () => {
    const { data: imgMap } = useQuery({
        queryKey: ['category-cover-images'],
        queryFn: async () => {
            const results = await Promise.all(
                CATEGORIES.map(cat =>
                    axios.get(`/api/shop?category=${cat.slug}&limit=1`)
                        .then(r => ({
                            slug: cat.slug,
                            img: r.data?.data?.products?.[0]?.media?.[0]?.secure_url || null,
                        }))
                        .catch(() => ({ slug: cat.slug, img: null }))
                )
            )
            return Object.fromEntries(results.map(r => [r.slug, r.img]))
        },
        staleTime: 10 * 60 * 1000,
    })

    return (
        <section className='bg-white px-4 lg:px-8 py-7'>
            {/* Desktop: 5-col grid */}
            <div className='hidden lg:grid grid-cols-5 gap-6'>
                {CATEGORIES.map(cat => (
                    <Tile key={cat.slug} cat={cat} img={imgMap?.[cat.slug]} />
                ))}
            </div>

            {/* Mobile: horizontal scroll */}
            <div className='lg:hidden overflow-x-auto scrollbar-hide -mx-4 px-4'>
                <div className='flex gap-4 pb-2' style={{ width: 'max-content' }}>
                    {CATEGORIES.map(cat => (
                        <MobileTile key={cat.slug} cat={cat} img={imgMap?.[cat.slug]} />
                    ))}
                </div>
            </div>
        </section>
    )
}

export default CategoryCircles
