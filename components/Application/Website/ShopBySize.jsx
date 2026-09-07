'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { IoIosArrowRoundForward } from 'react-icons/io'
import { FiHeart } from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { toggleWishlist } from '@/store/reducer/wishlistReducer'
import { WEBSITE_PRODUCT_DETAILS } from '@/routes/WebsiteRoute'

const ALL_CATEGORIES = [
    'uncovered-xorai',
    'premium-handloom',
    'budget-gamusa',
    'bihu-and-gifts',
    'bell-metal-crafts',
]

const ProductCard = ({ product }) => {
    const dispatch = useDispatch()
    const wishlistItems = useSelector(s => s.wishlistStore?.items || [])
    const isWishlisted = wishlistItems.includes(product._id)
    const img = product?.media?.[0]?.secure_url || '/assets/images/img-placeholder.webp'
    const disc = product?.discountPercentage || 0

    return (
        <Link
            href={WEBSITE_PRODUCT_DETAILS(product.slug)}
            className='group relative overflow-hidden rounded-xl block shadow-sm hover:shadow-md transition-shadow duration-300'
        >
            <div className='aspect-[3/4] w-full overflow-hidden'>
                <img
                    src={img}
                    alt={product.name}
                    className='w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500'
                    onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = '/assets/images/img-placeholder.webp' }}
                />
            </div>

            <button
                type='button'
                onClick={e => { e.preventDefault(); e.stopPropagation(); dispatch(toggleWishlist(product._id)) }}
                className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow transition-colors ${isWishlisted ? 'bg-primary text-white' : 'bg-white/90 text-gray-400 hover:text-primary'}`}
            >
                {isWishlisted ? <FaHeart size={12} /> : <FiHeart size={12} />}
            </button>

            {disc > 0 && (
                <span className='absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-sm'>
                    -{disc}%
                </span>
            )}

            <div className='absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-sm px-3 py-2'>
                <p className='text-white text-xs font-semibold truncate'>{product.name}</p>
                <p className='text-[#C9A543] text-xs font-bold mt-0.5'>
                    {product.sellingPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                </p>
            </div>
        </Link>
    )
}

const ShopBySize = () => {
    const { data: products, isLoading } = useQuery({
        queryKey: ['handpicked-all-categories'],
        queryFn: async () => {
            const results = await Promise.all(
                ALL_CATEGORIES.map(slug =>
                    axios.get(`/api/shop?category=${slug}&limit=2`)
                        .then(r => r.data?.data?.products || [])
                        .catch(() => [])
                )
            )
            return results.flat()
        },
        staleTime: 5 * 60 * 1000,
    })

    if (isLoading || !products?.length) return null

    return (
        <section className='py-12 px-4 lg:px-8 bg-[#fdf8f4]'>
            <div className='flex items-center justify-between mb-8'>
                <div>
                    <p className='text-xs font-bold tracking-[0.2em] text-primary uppercase mb-1'>Handpicked for You</p>
                    <h2 className='text-xl lg:text-2xl font-bold text-gray-900'>From Our Collections</h2>
                </div>
                <Link
                    href={WEBSITE_SHOP}
                    className='text-sm font-semibold text-gray-600 hover:text-primary flex items-center gap-1 transition-colors'
                >
                    View All <IoIosArrowRoundForward size={16} />
                </Link>
            </div>

            <div className='grid grid-cols-3 lg:grid-cols-5 gap-3'>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
        </section>
    )
}

export default ShopBySize
