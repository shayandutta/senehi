'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const sizes = [
    { label: 'S', img: 'https://picsum.photos/seed/size-s-kurti/300/420' },
    { label: 'M', img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=300&h=420&fit=crop&q=80' },
    { label: 'L', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=420&fit=crop&q=80' },
    { label: 'XL', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&h=420&fit=crop&q=80' },
    { label: 'XXL', img: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=300&h=420&fit=crop&q=80' },
    { label: 'XXXL', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=420&fit=crop&q=80' },
]

const ShopBySize = () => {
    return (
        <section className='py-14'>
            <div className='text-center mb-8 px-4'>
                <h2 className='text-xl sm:text-2xl font-black tracking-widest text-gray-900 uppercase'>
                    Shop Kurta Sets by Size
                </h2>
            </div>

            <div className='overflow-x-auto scrollbar-hide px-4 lg:px-16'>
                <div className='flex gap-4 min-w-max lg:min-w-0 lg:grid lg:grid-cols-6'>
                    {sizes.map((s) => (
                        <Link
                            key={s.label}
                            href={`${WEBSITE_SHOP}?category=kurties&size=${s.label}`}
                            className='flex flex-col items-center gap-3 group w-36 lg:w-auto'
                        >
                            <div className='relative w-full overflow-hidden rounded-sm aspect-[3/4] bg-black'>
                                <img
                                    src={s.img}
                                    alt={`Size ${s.label}`}
                                    className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                                    onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.background = '#111' }}
                                />
                                <div className='absolute top-3 left-0 right-0 flex justify-center'>
                                    <span className='bg-white text-gray-900 text-xs font-black px-3 py-1 tracking-widest border border-gray-200'>
                                        {s.label}
                                    </span>
                                </div>
                            </div>
                            <span className='bg-primary text-white text-[10px] font-bold tracking-widest px-5 py-2 group-hover:bg-primary/90 transition-colors whitespace-nowrap'>
                                SHOP NOW →
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default ShopBySize
