import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const categories = [
    { name: 'Sarees', slug: 'sarees', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&q=80' },
    { name: 'Anarkali Suits', slug: 'anarkali-suits', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=300&q=80' },
    { name: 'Kurta Sets', slug: 'kurta-sets', img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4503?w=300&q=80' },
    { name: 'Lehengas', slug: 'lehengas', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&q=80' },
    { name: 'Bridal Sarees', slug: 'bridal-sarees', img: 'https://images.unsplash.com/photo-1620189507195-68309c04c4d0?w=300&q=80' },
    { name: 'Designer Suits', slug: 'designer-suits', img: 'https://images.unsplash.com/photo-1617307932691-67e9f9acbc1b?w=300&q=80' },
    { name: 'Festive Wear', slug: 'festive-wear', img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&q=80' },
    { name: 'Party Wear', slug: 'party-wear', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&q=80' },
]

const CategoryCircles = () => {
    return (
        <section className='lg:px-32 px-4 py-14 bg-white'>
            <div className='text-center mb-8'>
                <p className='text-xs font-bold tracking-widest text-primary uppercase mb-1'>Collections</p>
                <h2 className='text-3xl sm:text-4xl font-light'>
                    Shop By <span className='font-bold'>Category</span>
                </h2>
            </div>
            <div className='flex justify-start lg:justify-center gap-5 sm:gap-6 lg:gap-8 overflow-x-auto pb-2 flex-nowrap scrollbar-hide'>
                {categories.map((cat) => (
                    <Link
                        key={cat.slug}
                        href={`${WEBSITE_SHOP}?category=${cat.slug}`}
                        className='flex flex-col items-center gap-3 group'
                    >
                        <div className='relative'>
                            {/* Outer decorative ring */}
                            <div className='absolute inset-0 rounded-full border-2 border-primary/0 group-hover:border-primary/60 transition-all duration-500 scale-110 group-hover:scale-100' />
                            {/* Circle */}
                            <div className='w-20 h-20 sm:w-24 sm:h-24 lg:w-24 lg:h-24 rounded-full overflow-hidden border-4 border-white shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all duration-400 ring-2 ring-primary/20 group-hover:ring-primary/50'>
                                <img
                                    src={cat.img}
                                    alt={cat.name}
                                    className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-500'
                                />
                            </div>
                        </div>
                        <span className='text-xs sm:text-sm font-semibold text-center text-gray-700 group-hover:text-primary transition-colors max-w-[90px] leading-tight'>
                            {cat.name}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    )
}

export default CategoryCircles
