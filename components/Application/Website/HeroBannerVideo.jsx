'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const HeroBannerVideo = () => {
    return (
        <section className='relative w-full h-[92vh] min-h-[500px] overflow-hidden bg-black'>
            {/* Background video — autoplay, muted, loop */}
            {/* Replace the src below with your own video URL for best results */}
            <video
                autoPlay
                muted
                loop
                playsInline
                preload='auto'
                className='absolute inset-0 w-full h-full object-cover'
                poster='https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1400&q=80'
            >
                <source src='https://assets.mixkit.co/videos/preview/mixkit-woman-in-a-traditional-indian-saree-41870-large.mp4' type='video/mp4' />
                <source src='https://videos.pexels.com/video-files/3571264/3571264-hd_1920_1080_30fps.mp4' type='video/mp4' />
            </video>

            {/* Dark gradient overlay */}
            <div className='absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent' />
            <div className='absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent' />

            {/* Content */}
            <div className='relative z-10 h-full flex items-center lg:px-32 px-6'>
                <div className='max-w-xl'>
                    <p className='text-xs font-bold tracking-[0.3em] text-amber-400 uppercase mb-4'>New Collection 2025</p>
                    <h1 className='text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-tight mb-4'>
                        Wear the<br />
                        <span className='text-primary'>Art of</span><br />
                        India
                    </h1>
                    <p className='text-white/70 text-base sm:text-lg mb-8 max-w-sm leading-relaxed'>
                        Handcrafted sarees &amp; ethnic wear — timeless elegance for every occasion.
                    </p>
                    <div className='flex items-center gap-4 flex-wrap'>
                        <Link
                            href={WEBSITE_SHOP}
                            className='bg-primary text-white font-bold px-8 py-4 rounded-full hover:bg-primary/90 transition-all hover:scale-105 text-sm shadow-lg shadow-primary/30'
                        >
                            Shop Collection
                        </Link>
                        <Link
                            href={WEBSITE_SHOP}
                            className='border-2 border-white text-white font-bold px-8 py-4 rounded-full hover:bg-white hover:text-gray-900 transition-all text-sm'
                        >
                            View Lookbook
                        </Link>
                    </div>

                    {/* Stats row */}
                    <div className='flex items-center gap-8 mt-10 flex-wrap'>
                        {[
                            { val: '500+', label: 'Saree Styles' },
                            { val: '10K+', label: 'Happy Customers' },
                            { val: '4.9★', label: 'Avg Rating' },
                        ].map(({ val, label }) => (
                            <div key={label}>
                                <p className='text-2xl font-black text-white'>{val}</p>
                                <p className='text-white/50 text-xs'>{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Scroll indicator */}
            <div className='absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-bounce'>
                <div className='w-5 h-8 border-2 border-white/40 rounded-full flex items-start justify-center pt-1.5'>
                    <div className='w-1 h-2 bg-white/60 rounded-full' />
                </div>
            </div>
        </section>
    )
}

export default HeroBannerVideo
