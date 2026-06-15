'use client'
import React from 'react'
import { IoStar } from 'react-icons/io5'
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Slider from "react-slick"

const testimonials = [
    {
        name: 'Priya Sharma',
        location: 'Mumbai',
        img: '/assets/company/test1.avif',
        review: 'I genuinely love wearing these sarees. So beautifully crafted, comfortable, and the quality is exceptional. Got so many compliments at my sister\'s wedding!',
        rating: 5,
    },
    {
        name: 'Anjali Mehta',
        location: 'Delhi',
        img: '/assets/company/test2.avif',
        review: 'It was a pleasure wearing this for my occasion. Absolutely loved the outfit, great quality fabric and the embroidery work is stunning. Will order again!',
        rating: 5,
    },
    {
        name: 'Sunita Rao',
        location: 'Hyderabad',
        img: '/assets/company/test3.webp',
        review: 'Ordered the bridal lehenga for my niece\'s wedding. Quality exceeded expectations. Heavy embroidery is flawless and it fit perfectly. Highly recommend!',
        rating: 5,
    },
    {
        name: 'Fatima Shaikh',
        location: 'Lucknow',
        img: '/assets/company/test4.jpg',
        review: 'The Anarkali set is beautifully made with great attention to detail. Embroidery is neat and the fabric is comfortable to wear all day. Very happy!',
        rating: 5,
    },
    {
        name: 'Meena Iyer',
        location: 'Chennai',
        img: '/assets/company/test5.jpeg',
        review: 'Quick delivery and authentic product. The Kanjivaram saree has that beautiful pure silk feel. Will be ordering again for Pongal!',
        rating: 5,
    },
    {
        name: 'Deepika Nair',
        location: 'Bengaluru',
        img: '/assets/company/test6.avif',
        review: 'The georgette saree drapes so beautifully. I wore it to a family function and everyone kept asking where I got it from. Packaging was also very elegant!',
        rating: 5,
    },
    {
        name: 'Rekha Verma',
        location: 'Jaipur',
        img: '/assets/company/test7.jpg',
        review: 'Absolutely gorgeous collection! The fabric quality is top notch and the colours are exactly as shown. Delivery was fast and packaging was beautiful.',
        rating: 5,
    },
    {
        name: 'Nisha Gupta',
        location: 'Pune',
        img: '/assets/company/test8.jpg',
        review: 'Loved every bit of my purchase. The saree is stunning and fits perfectly. Customer service was also very helpful. Will definitely shop again!',
        rating: 5,
    },
]

const Testimonial = () => {
    const settings = {
        dots: true,
        infinite: true,
        speed: 600,
        autoplay: true,
        autoplaySpeed: 4000,
        slidesToShow: 4,
        slidesToScroll: 1,
        responsive: [
            { breakpoint: 1024, settings: { slidesToShow: 3 } },
            { breakpoint: 640, settings: { slidesToShow: 3, dots: true } },
        ]
    }

    return (
        <section className='py-14 px-4 lg:px-20 bg-white [&_.slick-dots]:!bottom-[-8px]'>
            {/* Header */}
            <div className='text-center mb-10'>
                <h2 className='text-xl sm:text-2xl font-black text-primary uppercase tracking-widest'>
                    Customer Testimonials
                </h2>
            </div>

            {/* Slider */}
            <Slider {...settings}>
                {testimonials.map((item, i) => (
                    <div key={i} className='px-1.5 pb-10 h-full'>
                        <div className='bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-full'>
                            {/* Photo — fixed height */}
                            <div className='p-2.5 pb-0 shrink-0'>
                                <div className='w-full h-28 overflow-hidden rounded-lg'>
                                    <img
                                        src={item.img}
                                        alt={item.name}
                                        className='w-full h-full object-cover object-top'
                                    />
                                </div>
                            </div>
                            {/* Content — fixed height */}
                            <div className='p-3 flex flex-col justify-between flex-1'>
                                <p className='text-gray-700 text-xs leading-relaxed mb-2 line-clamp-3'>
                                    &quot;{item.review}&quot;
                                </p>
                                <div>
                                    <div className='flex items-center gap-0.5 mb-1'>
                                        {Array.from({ length: item.rating }).map((_, j) => (
                                            <IoStar key={j} size={11} className='text-amber-500' />
                                        ))}
                                    </div>
                                    <p className='font-black text-xs text-gray-900 uppercase tracking-wide'>{item.name}</p>
                                    <p className='text-[10px] text-gray-400'>{item.location}</p>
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
