'use client'
import React, { useState, useEffect } from 'react'
import ProductBox from './ProductBox'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { IoIosArrowRoundForward } from 'react-icons/io'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

const BestSelling = () => {
    const [visibleCount, setVisibleCount] = useState(20)
    const [perBatch, setPerBatch] = useState(20)

    useEffect(() => {
        const mobile = window.innerWidth < 768
        setVisibleCount(mobile ? 10 : 20)
        setPerBatch(mobile ? 10 : 20)
    }, [])

    const { data: allProducts, isLoading } = useQuery({
        queryKey: ['best-selling'],
        queryFn: async () => {
            const { data } = await axios.get('/api/shop?limit=80&sort=default_sorting')
            return data?.data?.products || []
        }
    })

    if (isLoading || !allProducts?.length) return null

    const visible = allProducts.slice(0, visibleCount)
    const hasMore = visibleCount < allProducts.length

    return (
        <section className='py-14'>
            <div className='flex justify-between items-center mb-8 px-4 lg:px-8'>
                <h2 className='sm:text-4xl text-2xl font-light'>
                    Best <span className='font-semibold'>Selling</span>
                </h2>
                <Link href={WEBSITE_SHOP} className='flex items-center gap-1 text-sm text-gray-500 hover:text-primary transition-colors'>
                    View All <IoIosArrowRoundForward size={18} />
                </Link>
            </div>

            <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4 px-4 lg:px-8'>
                {visible.map((product, i) => (
                    <ProductBox key={product._id} product={product} index={i} />
                ))}
            </div>

            {hasMore && (
                <div className='flex justify-center mt-10'>
                    <button
                        onClick={() => setVisibleCount(c => c + perBatch)}
                        className='border-2 border-gray-900 text-gray-900 font-bold text-xs tracking-widest px-10 py-3 hover:bg-gray-900 hover:text-white transition-all duration-300'
                    >
                        LOAD MORE
                    </button>
                </div>
            )}
        </section>
    )
}

export default BestSelling
