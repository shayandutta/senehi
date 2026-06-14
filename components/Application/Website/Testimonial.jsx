'use client'
import React from 'react'
import { IoStar } from 'react-icons/io5'
import { FaQuoteLeft } from 'react-icons/fa'
import { MdVerified } from 'react-icons/md'
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Slider from "react-slick"

const testimonials = [
    {
        name: 'Priya Sharma',
        location: 'Mumbai',
        avatar: 'P',
        color: 'bg-rose-500',
        review: 'The Banarasi saree I ordered is absolutely gorgeous! The silk quality is exceptional and the zari work is so intricate. Received so many compliments at my sister\'s wedding.',
        rating: 5,
        product: 'Banarasi Pure Silk Saree',
    },
    {
        name: 'Anjali Mehta',
        location: 'Delhi',
        avatar: 'A',
        color: 'bg-purple-500',
        review: 'I purchased the Kanjivaram saree for my daughter\'s engagement. It was exactly as shown — the color, the weight, the sheen. The packaging was beautiful too. Highly recommend!',
        rating: 5,
        product: 'Kanjivaram Wedding Saree',
    },
    {
        name: 'Carla Grace',
        location: 'Bengaluru',
        avatar: 'C',
        color: 'bg-blue-500',
        review: 'These are sooo pretty and very comfy. Perfect color as well. I love wearing these with a neutral top and Chelsea boots. Wicked cute.',
        rating: 4,
        product: 'Georgette Party Saree',
    },
    {
        name: 'Sunita Rao',
        location: 'Hyderabad',
        avatar: 'S',
        color: 'bg-amber-500',
        review: 'Ordered the bridal lehenga for my niece\'s wedding. The quality exceeded expectations. Heavy embroidery work is flawless and it fit perfectly after minor alterations.',
        rating: 5,
        product: 'Bridal Lehenga Choli Set',
    },
    {
        name: 'Meena Iyer',
        location: 'Chennai',
        avatar: 'M',
        color: 'bg-teal-500',
        review: 'Quick delivery and authentic product. The Kanjivaram saree has that beautiful pure silk feel you just can\'t find elsewhere. Will be ordering again for Pongal!',
        rating: 5,
        product: 'Kanjivaram Wedding Saree',
    },
    {
        name: 'Fatima Shaikh',
        location: 'Lucknow',
        avatar: 'F',
        color: 'bg-pink-500',
        review: 'The Anarkali set is beautifully made with great attention to detail. The embroidery is neat and the fabric is comfortable to wear all day. Very happy with the purchase.',
        rating: 4,
        product: 'Heavy Embroidered Anarkali Set',
    },
]

const Testimonial = () => {
    const settings = {
        dots: true,
        infinite: true,
        speed: 600,
        autoplay: true,
        autoplaySpeed: 4000,
        slidesToShow: 3,
        slidesToScroll: 1,
        responsive: [
            { breakpoint: 1280, settings: { slidesToShow: 3 } },
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 640, settings: { slidesToShow: 1, dots: false } },
        ]
    }

    const total = testimonials.length
    const avgRating = (testimonials.reduce((a, b) => a + b.rating, 0) / total).toFixed(1)

    return (
        <section className='lg:px-32 px-4 py-20'>
            {/* Header */}
            <div className='text-center mb-12'>
                <p className='text-xs font-bold tracking-widest text-black/50 uppercase mb-2'>Testimonials</p>
                <h2 className='text-3xl sm:text-4xl font-light text-gray-900 mb-3'>
                    What Our <span className='font-bold text-gray-900'>Customers Say</span>
                </h2>
                <p className='text-black/60 text-sm mb-6'>Real reviews from real customers who love Saree Elegance</p>

                {/* Rating summary */}
                <div className='flex items-center justify-center gap-6 flex-wrap'>
                    <div className='text-center'>
                        <p className='text-5xl font-black text-gray-900'>{avgRating}</p>
                        <div className='flex items-center gap-0.5 justify-center mt-1'>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <IoStar key={i} size={16} className='text-amber-500' />
                            ))}
                        </div>
                        <p className='text-black/50 text-xs mt-1'>Average Rating</p>
                    </div>
                    <div className='h-12 w-px bg-black/20 hidden sm:block' />
                    <div className='text-center'>
                        <p className='text-5xl font-black text-gray-900'>2.4K+</p>
                        <p className='text-black/50 text-xs mt-1'>Happy Customers</p>
                    </div>
                    <div className='h-12 w-px bg-black/20 hidden sm:block' />
                    <div className='text-center'>
                        <p className='text-5xl font-black text-gray-900'>98%</p>
                        <p className='text-black/50 text-xs mt-1'>Would Recommend</p>
                    </div>
                </div>
            </div>

            {/* Slider */}
            <Slider {...settings}>
                {testimonials.map((item, i) => (
                    <div key={i} className='px-3 pb-8'>
                        <div className='bg-black/5 border border-black/10 rounded-2xl p-6 hover:bg-black/10 transition-colors duration-300 h-full'>
                            <FaQuoteLeft size={24} className='text-black/25 mb-4' />
                            <p className='text-gray-800 text-sm leading-relaxed mb-5 line-clamp-4'>{item.review}</p>
                            <div className='flex items-center gap-1 mb-4'>
                                {Array.from({ length: item.rating }).map((_, j) => (
                                    <IoStar key={j} size={14} className='text-amber-500' />
                                ))}
                                {Array.from({ length: 5 - item.rating }).map((_, j) => (
                                    <IoStar key={j + 5} size={14} className='text-black/20' />
                                ))}
                            </div>
                            <div className='border-t border-black/10 pt-4 flex items-center gap-3'>
                                <div className={`w-10 h-10 rounded-full ${item.color} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                                    {item.avatar}
                                </div>
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-1'>
                                        <p className='font-bold text-sm text-gray-900'>{item.name}</p>
                                        <MdVerified size={14} className='text-blue-600 shrink-0' />
                                    </div>
                                    <p className='text-xs text-black/50 truncate'>{item.location} • {item.product}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </Slider>
        </section>
    )
}

export default Testimonial
