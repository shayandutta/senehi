'use client'
import React from 'react'
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Slider from "react-slick"
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'

const slides = [
    {
        img: 'https://picsum.photos/seed/slide-1/1400/700.jpg',
        tag: 'Celebrate Your Style',
        title: 'Bright Looks for\nSpecial Moments',
        cta: 'Shop Now',
        href: WEBSITE_SHOP,
    },
    {
        img: 'https://picsum.photos/seed/slide-2/1400/700.jpg',
        tag: 'New Arrivals 2026',
        title: 'Discover Heritage\nWeaves',
        cta: 'Explore Now',
        href: `${WEBSITE_SHOP}?category=sarees`,
    },
    {
        img: 'https://picsum.photos/seed/slide-3/1400/700.jpg',
        tag: 'Festive Season Special',
        title: 'Bridal Collection\n2026',
        cta: 'View Collection',
        href: `${WEBSITE_SHOP}?category=bridal-sarees`,
    },
    {
        img: 'https://picsum.photos/seed/slide-4/1400/700.jpg',
        tag: 'Up to 40% Off',
        title: 'Premium Sarees at\nBest Prices',
        cta: 'Shop Sale',
        href: WEBSITE_SHOP,
    },
]

const ArrowNext = ({ onClick }) => (
    <button onClick={onClick} type='button' className='w-12 h-12 flex justify-center items-center rounded-full absolute z-10 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm right-6 hover:bg-white transition-colors shadow-md'>
        <LuChevronRight size={22} className='text-gray-700' />
    </button>
)
const ArrowPrev = ({ onClick }) => (
    <button onClick={onClick} type='button' className='w-12 h-12 flex justify-center items-center rounded-full absolute z-10 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm left-6 hover:bg-white transition-colors shadow-md'>
        <LuChevronLeft size={22} className='text-gray-700' />
    </button>
)

const MainSlider = () => {
    const settings = {
        dots: true,
        infinite: true,
        speed: 800,
        autoplay: true,
        autoplaySpeed: 5000,
        nextArrow: <ArrowNext />,
        prevArrow: <ArrowPrev />,
        responsive: [
            { breakpoint: 480, settings: { arrows: false } }
        ]
    }

    return (
        <div className='relative'>
            <Slider {...settings}>
                {slides.map((slide, i) => (
                    <div key={i} className='relative'>
                        <div className='relative h-[420px] sm:h-[520px] lg:h-[620px] overflow-hidden'>
                            <img
                                src={slide.img}
                                alt={slide.title}
                                className='w-full h-full object-cover object-top'
                            />
                            {/* Gradient overlay */}
                            <div className='absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent' />
                            {/* Content */}
                            <div className='absolute inset-0 flex items-end pb-16 lg:px-32 px-8'>
                                <div className='max-w-lg'>
                                    <p className='text-xs font-semibold tracking-[0.3em] uppercase text-amber-400 mb-3'>
                                        {slide.tag}
                                    </p>
                                    <h1 className='text-3xl sm:text-5xl font-light text-white leading-tight mb-6 whitespace-pre-line'>
                                        {slide.title.split('\n')[0]}<br />
                                        <span className='font-bold'>{slide.title.split('\n')[1]}</span>
                                    </h1>
                                    <Link
                                        href={slide.href}
                                        className='inline-block border border-white text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-white hover:text-primary transition-all duration-300'
                                    >
                                        {slide.cta}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </Slider>
        </div>
    )
}

export default MainSlider
