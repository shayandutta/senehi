'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const sizes = [
    { label: 'S',     img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&h=420&fit=crop&q=80' },
    { label: 'M',     img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=300&h=420&fit=crop&q=80' },
    { label: 'L',     img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=420&fit=crop&q=80' },
    { label: 'XL',    img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=300&h=420&fit=crop&q=80' },
    { label: 'XXL',   img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=300&h=420&fit=crop&q=80' },
    { label: 'XXXL',  img: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=300&h=420&fit=crop&q=80' },
]

const ShopBySize = () => {
    return (
        <section className='pt-12 pb-4 px-4 lg:px-16 bg-white'>
            <h2 className='text-center text-lg sm:text-xl font-black tracking-widest text-primary uppercase mb-6'>
                Shop Kurta Sets by Size
            </h2>

            <div className='grid grid-cols-3 lg:grid-cols-6 gap-3'>
                {sizes.map((s) => (
                    <Link
                        key={s.label}
                        href={`${WEBSITE_SHOP}?category=kurties&size=${s.label}`}
                        className='relative overflow-hidden rounded-xl group block'
                    >
                        {/* Image */}
                        <div className='aspect-[3/4] w-full overflow-hidden'>
                            <img
                                src={s.img}
                                alt={`Size ${s.label}`}
                                className='w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500'
                            />
                        </div>

                        {/* Size badge — top left */}
                        <span className='absolute top-2 left-2 bg-white text-black text-xs font-black px-2 py-0.5 rounded-sm'>
                            {s.label}
                        </span>

                        {/* Shop Now — bottom bar */}
                        <div className='absolute bottom-0 left-0 right-0 bg-white text-black text-[10px] font-black tracking-widest text-center py-1.5'>
                            SHOP NOW →
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    )
}

export default ShopBySize
