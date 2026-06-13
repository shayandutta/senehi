'use client'
import React, { useState } from 'react'
import { FaPlay } from 'react-icons/fa'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const VideoSection = () => {
    const [playing, setPlaying] = useState(false)

    return (
        <section className='lg:px-32 px-4 py-16 bg-[#fdf8f5]'>
            <div className='text-center mb-10'>
                <p className='text-xs font-bold tracking-widest text-primary uppercase mb-2'>Our Story</p>
                <h2 className='text-3xl sm:text-4xl font-light'>
                    Crafted With <span className='font-bold'>Tradition & Love</span>
                </h2>
                <p className='text-gray-500 text-sm mt-3 max-w-xl mx-auto'>
                    Watch how our artisans weave magic into every saree — from loom to wardrobe, every thread tells a story of India&apos;s rich heritage.
                </p>
            </div>

            <div className='grid lg:grid-cols-2 gap-8 items-center'>
                {/* Video embed */}
                <div className='relative rounded-2xl overflow-hidden shadow-2xl aspect-video bg-black'>
                    {playing ? (
                        <iframe
                            className='w-full h-full'
                            src='https://www.youtube.com/embed/7vHMbHiKBKg?autoplay=1&rel=0'
                            title='Saree Weaving Process'
                            allow='autoplay; encrypted-media'
                            allowFullScreen
                        />
                    ) : (
                        <>
                            <img
                                src='https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80'
                                alt='Saree crafting video thumbnail'
                                className='w-full h-full object-cover'
                            />
                            <div className='absolute inset-0 bg-black/40 flex items-center justify-center'>
                                <button
                                    onClick={() => setPlaying(true)}
                                    className='w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform duration-300 group'
                                    aria-label='Play video'
                                >
                                    <FaPlay size={24} className='text-primary ml-1 group-hover:scale-110 transition-transform' />
                                </button>
                            </div>
                            <div className='absolute bottom-4 left-4 text-white'>
                                <p className='text-xs font-semibold tracking-wide opacity-80'>PLAY VIDEO</p>
                                <p className='text-lg font-bold'>The Art of Weaving</p>
                            </div>
                        </>
                    )}
                </div>

                {/* Content */}
                <div className='space-y-6'>
                    <div className='flex gap-4 items-start'>
                        <div className='w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0 mt-1'>
                            <span className='text-primary font-bold text-sm'>01</span>
                        </div>
                        <div>
                            <h3 className='font-bold text-gray-900 mb-1'>Handwoven Excellence</h3>
                            <p className='text-sm text-gray-500 leading-relaxed'>Each saree is handwoven by master artisans using traditional techniques passed down through generations.</p>
                        </div>
                    </div>
                    <div className='flex gap-4 items-start'>
                        <div className='w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0 mt-1'>
                            <span className='text-primary font-bold text-sm'>02</span>
                        </div>
                        <div>
                            <h3 className='font-bold text-gray-900 mb-1'>Premium Silk Fabrics</h3>
                            <p className='text-sm text-gray-500 leading-relaxed'>We source only the finest pure silk and natural fabrics to ensure comfort, durability, and elegance.</p>
                        </div>
                    </div>
                    <div className='flex gap-4 items-start'>
                        <div className='w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0 mt-1'>
                            <span className='text-primary font-bold text-sm'>03</span>
                        </div>
                        <div>
                            <h3 className='font-bold text-gray-900 mb-1'>Ethically Made</h3>
                            <p className='text-sm text-gray-500 leading-relaxed'>Fair wages, safe working conditions, and sustainable practices — we believe in fashion with a conscience.</p>
                        </div>
                    </div>
                    <Link
                        href={WEBSITE_SHOP}
                        className='inline-flex items-center gap-2 bg-primary text-white font-semibold px-8 py-3 rounded-full hover:bg-primary/90 transition-colors text-sm'
                    >
                        Shop Collection
                    </Link>
                </div>
            </div>
        </section>
    )
}

export default VideoSection
