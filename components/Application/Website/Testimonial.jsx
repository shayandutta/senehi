'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { IoStar } from 'react-icons/io5'
import axios from 'axios'
import { WEBSITE_PRODUCT_DETAILS } from '@/routes/WebsiteRoute'
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Slider from "react-slick"

const Testimonial = () => {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let ignore = false
        axios.get('/api/review/testimonials?limit=12')
            .then(res => { if (!ignore && res.data?.success) setItems(res.data.data) })
            .catch(() => { if (!ignore) setItems([]) })
            .finally(() => { if (!ignore) setLoading(false) })
        return () => { ignore = true }
    }, [])

    if (loading || items.length === 0) return null

    const settings = {
        dots: true,
        infinite: items.length > 4,
        speed: 600,
        autoplay: true,
        autoplaySpeed: 4000,
        slidesToShow: 4,
        slidesToScroll: 1,
        responsive: [
            { breakpoint: 1280, settings: { slidesToShow: 3 } },
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 640, settings: { slidesToShow: 1.15, arrows: false, dots: false } },
        ],
    }

    return (
        <section className='py-14 px-4 lg:px-20 bg-white [&_.slick-dots]:!bottom-[-6px] [&_.slick-track]:!flex [&_.slick-slide]:h-auto [&_.slick-slide>div]:h-full'>
            <div className='text-center mb-10'>
                <h2 className='text-xl sm:text-2xl font-black text-primary uppercase tracking-widest'>
                    Customer Testimonials
                </h2>
            </div>

            <div className='relative'>
                {/* edge fades — scroll affordance on mobile */}
                <div className='pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white to-transparent sm:hidden' />
                <div className='pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white to-transparent sm:hidden' />
                <Slider {...settings}>
                {items.map(item => (
                    <div key={item._id} className='h-full px-1.5 pb-10'>
                        <Link
                            href={item.productSlug ? WEBSITE_PRODUCT_DETAILS(item.productSlug) : '#'}
                            className='group flex h-full flex-col overflow-hidden border border-black bg-white transition-all hover:shadow-md'
                        >
                            {/* Product photo — 4:3 on mobile, 16:9 on web */}
                            <div className='relative w-full aspect-[4/3] md:aspect-video overflow-hidden bg-gray-100'>
                                {item.image ? (
                                    <img
                                        src={item.image}
                                        alt={item.productName || item.name}
                                        className='h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105'
                                    />
                                ) : (
                                    <div className='flex h-full w-full items-center justify-center text-xs text-gray-400'>No image</div>
                                )}
                                {/* SOLD badge */}
                                <span className='absolute left-0 top-3 bg-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow'>
                                    Sold
                                </span>
                                <span className='absolute bottom-2 left-2 rounded-sm bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-gray-700'>
                                    ✓ Verified Purchase
                                </span>
                            </div>

                            {/* Body — fixed structure so every card is the same height */}
                            <div className='flex flex-1 flex-col p-3'>
                                <p className='mb-3 line-clamp-3 min-h-[3.9em] text-xs leading-relaxed text-gray-700'>
                                    &quot;{item.review}&quot;
                                </p>

                                <div className='mt-auto'>
                                    <div className='mb-1 flex items-center gap-0.5'>
                                        {Array.from({ length: Math.round(item.rating) }).map((_, j) => (
                                            <IoStar key={j} size={11} className='text-amber-500' />
                                        ))}
                                    </div>
                                    <p className='line-clamp-2 min-h-[2.4em] text-xs font-black uppercase leading-[1.2] tracking-wide text-gray-900'>
                                        {item.name}
                                    </p>
                                    <p className='line-clamp-1 text-[10px] text-gray-400'>
                                        on {item.productName}
                                    </p>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
                </Slider>
            </div>
        </section>
    )
}

export default Testimonial
