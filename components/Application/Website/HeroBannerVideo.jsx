'use client'
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const slides = [
    {
        img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1600&q=85',
        title: 'New Arrivals',
        subtitle: 'Fresh Fashion Finds',
        cta: 'SHOP NOW',
        align: 'right',
    },
    {
        img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1600&q=85',
        title: 'Bestsellers',
        subtitle: 'The Bestseller Edit',
        cta: 'SHOP NOW',
        align: 'right',
    },
    {
        img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600&q=85',
        title: 'Flat 30%–50% Off',
        subtitle: 'Sarees • Suits • Lehengas • Pure Silk',
        cta: 'SHOP NOW',
        align: 'right',
        badge: '10 Years of Koskii',
    },
]

const HeroBannerVideo = () => {
    const [active, setActive] = useState(0)
    const [transitioning, setTransitioning] = useState(false)

    const goTo = useCallback((idx) => {
        if (transitioning) return
        setTransitioning(true)
        setTimeout(() => {
            setActive(idx)
            setTransitioning(false)
        }, 300)
    }, [transitioning])

    useEffect(() => {
        const t = setInterval(() => {
            goTo((active + 1) % slides.length)
        }, 5000)
        return () => clearInterval(t)
    }, [active, goTo])

    const s = slides[active]

    return (
        <section className='relative w-full h-[60vh] min-h-[400px] overflow-hidden bg-black'>
            {/* Preload all images in background */}
            {slides.map((sl, i) => (
                <img
                    key={i}
                    src={sl.img}
                    alt=''
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden={i !== active}
                />
            ))}

            {/* Gradient overlays */}
            <div className='absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/40 pointer-events-none' />
            <div className='absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/50 pointer-events-none' />

            {/* Text content — right aligned like koskii */}
            <div className={`absolute inset-0 flex items-center transition-opacity duration-300 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
                <div className='w-full px-8 lg:px-20 flex justify-end'>
                    <div className='text-right max-w-lg'>
                        {s.badge && (
                            <div className='inline-block border-2 border-[#c9a84c] rounded-full px-4 py-1 mb-3'>
                                <span className='text-[#c9a84c] text-xs font-bold tracking-widest uppercase'>{s.badge}</span>
                            </div>
                        )}
                        <h1 className='text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-3'
                            style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
                            {s.title}
                        </h1>
                        <p className='text-white/80 text-sm sm:text-base mb-6 tracking-wide'>{s.subtitle}</p>
                        <Link
                            href={WEBSITE_SHOP}
                            className='inline-block bg-white text-gray-900 font-bold text-sm tracking-widest px-8 py-3 hover:bg-gray-100 transition-colors'
                        >
                            {s.cta}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Dot indicators */}
            <div className='absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10'>
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goTo(i)}
                        className={`rounded-full transition-all duration-300 ${i === active ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`}
                        aria-label={`Slide ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    )
}

export default HeroBannerVideo
