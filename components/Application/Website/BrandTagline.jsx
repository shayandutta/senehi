import Link from 'next/link'
import React from 'react'

const BrandTagline = () => {
    return (
        <section className='bg-primary text-primary-foreground py-16 px-4'>
            <div className='max-w-3xl mx-auto text-center'>
                <p className='text-xs font-semibold tracking-[0.3em] uppercase opacity-70 mb-4'>
                    Fashion That Celebrates Individuality
                </p>
                <h2 className='text-2xl sm:text-4xl font-light leading-snug mb-8'>
                    Our journey is built on creativity and heritage, shaping fashion that celebrates
                    <span className='italic font-medium'> individuality </span>
                    and timeless beauty.
                </h2>
                <Link
                    href="/about-us"
                    className='inline-block border border-primary-foreground px-8 py-3 rounded-full text-sm font-medium hover:bg-primary-foreground hover:text-primary transition-all duration-300'
                >
                    Learn More
                </Link>
            </div>
        </section>
    )
}

export default BrandTagline
