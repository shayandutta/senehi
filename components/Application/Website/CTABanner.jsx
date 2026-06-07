import Link from 'next/link'
import React from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const CTABanner = () => {
    return (
        <section className='relative overflow-hidden bg-[#1a0a0e] min-h-[420px] flex items-center'>
            <img
                src='https://picsum.photos/seed/cta-banner/1400/420.jpg'
                alt='Festive collection'
                className='absolute inset-0 w-full h-full object-cover opacity-50'
            />
            <div className='relative z-10 lg:px-32 px-8 py-16 max-w-xl'>
                <p className='text-xs font-semibold tracking-[0.3em] uppercase text-amber-400 mb-3'>
                    Find Our Deals
                </p>
                <h2 className='text-3xl sm:text-5xl font-light text-white leading-tight mb-6'>
                    Discover Festive<br />
                    <span className='font-semibold'>Wardrobe Now on Sale</span>
                </h2>
                <Link
                    href={WEBSITE_SHOP}
                    className='inline-block border border-white text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-white hover:text-primary transition-all duration-300'
                >
                    Don&apos;t Miss Out
                </Link>
            </div>
            <div className='absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent pointer-events-none' />
        </section>
    )
}

export default CTABanner
