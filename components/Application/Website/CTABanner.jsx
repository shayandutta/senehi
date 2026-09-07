import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const CTABanner = () => {
    return (
        <section className='px-6 lg:px-16 py-8'>
            <div className='flex overflow-hidden bg-[#f5ede0] border border-black' style={{ minHeight: 240 }}>
                {/* Left: text */}
                <div className='flex-1 px-8 py-10 flex flex-col justify-center'>
                    <p className='text-gray-800 text-xl sm:text-2xl font-light leading-snug'>
                        One Outfit.<br />
                        Multiple Functions?{' '}
                        <span className='font-black italic text-primary' style={{ fontFamily: 'Georgia, serif' }}>Risky.</span>
                    </p>
                    <p className='text-gray-500 text-sm mt-2'>Don&apos;t settle for just one.</p>
                    <div className='mt-4'>
                        <p className='text-[11px] font-black tracking-widest text-gray-500 uppercase'>Kurties</p>
                        <p className='text-xl font-light text-gray-900'>Starting at <span className='font-black text-2xl'>₹1895</span></p>
                    </div>
                    <Link
                        href={`${WEBSITE_SHOP}?category=kurties`}
                        className='inline-block mt-5 border-2 border-gray-800 text-gray-800 font-bold text-xs tracking-widest px-6 py-2.5 hover:bg-gray-800 hover:text-white transition-all duration-300 w-fit'
                    >
                        SHOP NOW
                    </Link>
                </div>

                {/* Right: model image */}
                <div className='w-[55%] shrink-0 hidden sm:block'>
                    <img
                        src='https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&h=500&fit=crop&q=85'
                        alt='Kurta sets'
                        className='w-full h-full object-cover object-top'
                    />
                </div>
            </div>
        </section>
    )
}

export default CTABanner
