import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const categories = [
    { name: 'Sarees', slug: 'sarees', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=300&q=80' },
    { name: 'Anarkali Suits', slug: 'anarkali-suits', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=300&q=80' },
    { name: 'Kurta Sets', slug: 'kurta-sets', img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4503?w=300&q=80' },
    { name: 'Lehengas', slug: 'lehengas', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&q=80' },
    { name: 'Bridal Sarees', slug: 'bridal-sarees', img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=300&q=80' },
    { name: 'Designer Suits', slug: 'designer-suits', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&q=80' },
    { name: 'Festive Wear', slug: 'festive-wear', img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&q=80' },
    { name: 'Party Wear', slug: 'party-wear', img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=300&q=80' },
]

const CategoryItem = ({ cat }) => (
    <Link
        href={`${WEBSITE_SHOP}?category=${cat.slug}`}
        className='flex flex-col items-center gap-3 group shrink-0'
    >
        <div className='relative'>
            <div className='absolute inset-0 rounded-full border-2 border-primary/0 group-hover:border-primary/60 transition-all duration-500 scale-110 group-hover:scale-100' />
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
)

const CategoryCircles = () => {
    return (
        <section className='py-14 bg-white overflow-hidden'>
            <div className='text-center mb-8 lg:px-32 px-4'>
                <p className='text-xs font-bold tracking-widest text-primary uppercase mb-1'>Collections</p>
                <h2 className='text-3xl sm:text-4xl font-light'>
                    Shop By <span className='font-bold'>Category</span>
                </h2>
            </div>

            {/* Desktop: static centered row */}
            <div className='hidden lg:flex justify-center gap-8 lg:px-32 px-4'>
                {categories.map((cat) => (
                    <CategoryItem key={cat.slug} cat={cat} />
                ))}
            </div>

            {/* Mobile/Tablet: continuous auto-scroll marquee */}
            <div className='lg:hidden relative'>
                <style>{`
                    @keyframes categoryScroll {
                        0%   { transform: translateX(0); }
                        100% { transform: translateX(-50%); }
                    }
                    .category-marquee {
                        display: flex;
                        gap: 1.5rem;
                        width: max-content;
                        animation: categoryScroll 18s linear infinite;
                    }
                    .category-marquee:hover {
                        animation-play-state: paused;
                    }
                `}</style>
                <div className='overflow-hidden py-2'>
                    <div className='category-marquee'>
                        {/* Render twice for seamless loop */}
                        {[...categories, ...categories].map((cat, i) => (
                            <CategoryItem key={`${cat.slug}-${i}`} cat={cat} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CategoryCircles
