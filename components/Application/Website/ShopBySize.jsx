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

const GAMUSA_TYPES = [
    { label: 'Budget Gamusa', slug: 'budget-gamusa' },
    { label: 'Miniature Xorai', slug: 'miniature-xorai' },
    { label: 'Bihu & Gifts', slug: 'bihu-and-gifts' },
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
                    onError={e => { e.target.src = '/assets/images/img-placeholder.webp' }}
                />
            </div>

            {/* Wishlist */}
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

            {/* Bottom info bar */}
            <div className='absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-sm px-3 py-2'>
                <p className='text-white text-xs font-semibold truncate'>{product.name}</p>
                <p className='text-[#f0c040] text-xs font-bold mt-0.5'>
                    {product.sellingPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                </p>
            </div>
        </Link>
    )
}

const CategoryStrip = ({ slug, label }) => {
    const { data, isLoading } = useQuery({
        queryKey: ['gamusa-strip', slug],
        queryFn: async () => {
            const { data } = await axios.get(`/api/shop?category=${slug}&limit=6`)
            return data?.data?.products || []
        },
        staleTime: 5 * 60 * 1000,
    })

    if (isLoading || !data?.length) return null

    return (
        <div className='mb-10'>
            <div className='flex items-center justify-between mb-4'>
                <h3 className='text-base font-bold text-gray-800'>{label}</h3>
                <Link
                    href={`${WEBSITE_SHOP}?category=${slug}`}
                    className='text-xs font-semibold text-primary flex items-center gap-0.5 hover:underline'
                >
                    View All <IoIosArrowRoundForward size={14} />
                </Link>
            </div>
            <div className='grid grid-cols-3 lg:grid-cols-6 gap-3'>
                {data.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
        </div>
    )
}

const ShopBySize = () => {
    return (
        <section className='py-12 px-4 lg:px-8 bg-[#fdf8f4]'>
            <div className='flex items-center justify-between mb-8'>
                <div>
                    <p className='text-xs font-bold tracking-[0.2em] text-primary uppercase mb-1'>Handpicked for You</p>
                    <h2 className='text-xl lg:text-2xl font-bold text-gray-900'>Gamusas & More</h2>
                </div>
                <Link
                    href={`${WEBSITE_SHOP}?category=budget-gamusa`}
                    className='text-sm font-semibold text-gray-600 hover:text-primary flex items-center gap-1 transition-colors'
                >
                    All Gamusas <IoIosArrowRoundForward size={16} />
                </Link>
            </div>

            {GAMUSA_TYPES.map(({ slug, label }) => (
                <CategoryStrip key={slug} slug={slug} label={label} />
            ))}
        </section>
    )
}

export default ShopBySize
