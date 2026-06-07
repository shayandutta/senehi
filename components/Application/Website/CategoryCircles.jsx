import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const categories = [
    { name: 'Sarees', slug: 'sarees', img: 'https://picsum.photos/seed/sarees-cat/200/200.jpg' },
    { name: 'Anarkali Suits', slug: 'anarkali-suits', img: 'https://picsum.photos/seed/anarkali-cat/200/200.jpg' },
    { name: 'Kurta Sets', slug: 'kurta-sets', img: 'https://picsum.photos/seed/kurta-cat/200/200.jpg' },
    { name: 'Lehengas', slug: 'lehengas', img: 'https://picsum.photos/seed/lehenga-cat/200/200.jpg' },
    { name: 'Bridal Sarees', slug: 'bridal-sarees', img: 'https://picsum.photos/seed/bridal-cat/200/200.jpg' },
    { name: 'Designer Suits', slug: 'designer-suits', img: 'https://picsum.photos/seed/designer-cat/200/200.jpg' },
    { name: 'Festive Wear', slug: 'festive-wear', img: 'https://picsum.photos/seed/festive-cat/200/200.jpg' },
    { name: 'Party Wear', slug: 'party-wear', img: 'https://picsum.photos/seed/party-cat/200/200.jpg' },
]

const CategoryCircles = () => {
    return (
        <section className='lg:px-32 px-4 py-10'>
            <div className='flex justify-center gap-4 sm:gap-8 flex-wrap'>
                {categories.map((cat) => (
                    <Link
                        key={cat.slug}
                        href={`${WEBSITE_SHOP}?category=${cat.slug}`}
                        className='flex flex-col items-center gap-2 group'
                    >
                        <div className='w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-transparent group-hover:border-primary transition-all duration-300 ring-2 ring-primary/20 group-hover:ring-primary/60'>
                            <img
                                src={cat.img}
                                alt={cat.name}
                                className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-300'
                            />
                        </div>
                        <span className='text-xs sm:text-sm font-medium text-center text-gray-700 group-hover:text-primary transition-colors'>
                            {cat.name}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    )
}

export default CategoryCircles
