'use client'
import React from 'react'
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import Slider from "react-slick"
import { LuChevronLeft, LuChevronRight } from "react-icons/lu"
import ProductBox from './ProductBox'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { IoIosArrowRoundForward } from 'react-icons/io'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

const ArrowNext = ({ onClick }) => (
    <button onClick={onClick} type='button' className='w-10 h-10 flex justify-center items-center rounded-full absolute z-10 top-1/2 -translate-y-1/2 bg-white shadow-md border right-0 translate-x-1/2'>
        <LuChevronRight size={18} className='text-gray-600' />
    </button>
)
const ArrowPrev = ({ onClick }) => (
    <button onClick={onClick} type='button' className='w-10 h-10 flex justify-center items-center rounded-full absolute z-10 top-1/2 -translate-y-1/2 bg-white shadow-md border left-0 -translate-x-1/2'>
        <LuChevronLeft size={18} className='text-gray-600' />
    </button>
)

const BestSelling = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['best-selling'],
        queryFn: async () => {
            const { data } = await axios.get('/api/shop?limit=8&sort=default_sorting')
            return data?.data?.products || []
        }
    })

    const settings = {
        dots: false,
        infinite: true,
        speed: 500,
        slidesToShow: 5,
        slidesToScroll: 1,
        nextArrow: <ArrowNext />,
        prevArrow: <ArrowPrev />,
        responsive: [
            { breakpoint: 1280, settings: { slidesToShow: 4 } },
            { breakpoint: 1024, settings: { slidesToShow: 3 } },
            { breakpoint: 768, settings: { slidesToShow: 2 } },
            { breakpoint: 480, settings: { slidesToShow: 1, arrows: false } },
        ]
    }

    if (isLoading || !data?.length) return null

    return (
        <section className='lg:px-32 px-4 py-14'>
            <div className='flex justify-between items-center mb-8'>
                <h2 className='sm:text-4xl text-2xl font-light'>
                    Best <span className='font-semibold'>Selling</span>
                </h2>
                <Link href={WEBSITE_SHOP} className='flex items-center gap-1 text-sm text-gray-500 hover:text-primary transition-colors'>
                    View All <IoIosArrowRoundForward size={18} />
                </Link>
            </div>
            <div className='relative px-6'>
                <Slider {...settings}>
                    {data.map((product, i) => (
                        <div key={product._id} className='px-2'>
                            <ProductBox product={product} index={i} />
                        </div>
                    ))}
                </Slider>
            </div>
        </section>
    )
}

export default BestSelling
