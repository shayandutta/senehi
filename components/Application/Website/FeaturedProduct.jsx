import axios from 'axios'
import Link from 'next/link'
import React from 'react'
import { IoIosArrowRoundForward } from 'react-icons/io'
import ProductBox from './ProductBox'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const FeaturedProduct = async ({ title = 'Featured Products', viewAllHref = WEBSITE_SHOP, limit = 8 }) => {
    let products = []
    try {
        const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/product/get-featured-product`)
        if (data.success) products = data.data.slice(0, limit)
    } catch (e) {
        console.error(e)
    }

    if (!products.length) return null

    return (
        <section className='lg:px-32 px-4 py-14'>
            <div className='flex justify-between items-center mb-8'>
                <h2 className='sm:text-4xl text-2xl font-light'>
                    {title.split(' ').slice(0, -1).join(' ')}{' '}
                    <span className='font-semibold'>{title.split(' ').slice(-1)[0]}</span>
                </h2>
                <Link href={viewAllHref} className='flex items-center gap-1 text-sm text-gray-500 hover:text-primary transition-colors'>
                    View All <IoIosArrowRoundForward size={18} />
                </Link>
            </div>
            <div className='grid md:grid-cols-4 grid-cols-2 sm:gap-6 gap-3'>
                {products.map((product, i) => (
                    <ProductBox key={product._id} product={product} index={i} />
                ))}
            </div>
        </section>
    )
}

export default FeaturedProduct
