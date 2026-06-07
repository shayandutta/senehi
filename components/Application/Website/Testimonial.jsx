'use client'
import React from 'react'
import { IoStar } from 'react-icons/io5'
import { FaQuoteLeft } from 'react-icons/fa'
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Slider from "react-slick"

const testimonials = [
    {
        name: 'Priya Sharma',
        location: 'Mumbai',
        review: 'The Banarasi saree I ordered is absolutely gorgeous! The silk quality is exceptional and the zari work is so intricate. Received so many compliments at my sister\'s wedding.',
        rating: 5,
        product: 'Banarasi Pure Silk Saree',
    },
    {
        name: 'Anjali Mehta',
        location: 'Delhi',
        review: 'I purchased the Kanjivaram saree for my daughter\'s engagement. It was exactly as shown — the color, the weight, the sheen. The packaging was beautiful too. Highly recommend!',
        rating: 5,
        product: 'Kanjivaram Wedding Saree',
    },
    {
        name: 'Carla Grace',
        location: 'Bengaluru',
        review: 'These are sooo pretty and very comfy. Perfect color as well. I love wearing these with a neutral top and Chelsea boots. Wicked cute.',
        rating: 4,
        product: 'Georgette Party Saree',
    },
    {
        name: 'Sunita Rao',
        location: 'Hyderabad',
        review: 'Ordered the bridal lehenga for my niece\'s wedding. The quality exceeded expectations. Heavy embroidery work is flawless and it fit perfectly after minor alterations.',
        rating: 5,
        product: 'Bridal Lehenga Choli Set',
    },
    {
        name: 'Meena Iyer',
        location: 'Chennai',
        review: 'Quick delivery and authentic product. The Kanjivaram saree has that beautiful pure silk feel you just can\'t find elsewhere. Will be ordering again for Pongal!',
        rating: 5,
        product: 'Kanjivaram Wedding Saree',
    },
    {
        name: 'Fatima Shaikh',
        location: 'Lucknow',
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
        autoplaySpeed: 4500,
        slidesToShow: 4,
        slidesToScroll: 1,
        responsive: [
            { breakpoint: 1280, settings: { slidesToShow: 3 } },
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 640, settings: { slidesToShow: 1, dots: false } },
        ]
    }

    return (
        <section className='bg-[#fdf8f5] lg:px-32 px-4 py-16'>
            <h2 className='text-center text-3xl sm:text-4xl font-light mb-2'>
                Happy <span className='font-semibold'>Customers</span>
            </h2>
            <p className='text-center text-gray-500 text-sm mb-10'>What our customers are saying about us</p>
            <Slider {...settings}>
                {testimonials.map((item, i) => (
                    <div key={i} className='px-2'>
                        <div className='bg-white rounded-xl p-5 shadow-sm border border-gray-100 h-full'>
                            <div className='flex items-center gap-1 mb-3'>
                                {Array.from({ length: item.rating }).map((_, j) => (
                                    <IoStar key={j} size={14} className='text-amber-400' />
                                ))}
                                {Array.from({ length: 5 - item.rating }).map((_, j) => (
                                    <IoStar key={j + 5} size={14} className='text-gray-200' />
                                ))}
                                <span className='text-xs text-gray-400 ml-1'>Verified Buyer</span>
                            </div>
                            <FaQuoteLeft size={16} className='text-primary/30 mb-2' />
                            <p className='text-sm text-gray-600 leading-relaxed mb-4 line-clamp-4'>{item.review}</p>
                            <div className='border-t pt-3'>
                                <p className='font-semibold text-sm text-gray-800'>{item.name}</p>
                                <p className='text-xs text-gray-400'>{item.location} &nbsp;•&nbsp; {item.product}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </Slider>
        </section>
    )
}

export default Testimonial
