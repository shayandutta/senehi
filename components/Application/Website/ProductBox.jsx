'use client'
import React from 'react'
import Link from 'next/link'
import { WEBSITE_PRODUCT_DETAILS } from '@/routes/WebsiteRoute'
import { IoStar } from 'react-icons/io5'
import { FiHeart } from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { toggleWishlist } from '@/store/reducer/wishlistReducer'

const BADGES = ['TOP RATED', 'BESTSELLER', 'NEW ARRIVAL', 'TRENDING']

const ProductBox = ({ product, index = 0 }) => {
    const dispatch = useDispatch()
    const wishlistItems = useSelector(store => store.wishlistStore?.items || [])
    const isWishlisted = wishlistItems.includes(product._id)

    const disc = product?.discountPercentage || 0
    const imgSrc = product?.media?.[0]?.secure_url || '/assets/images/img-placeholder.webp'
    const badge = BADGES[index % BADGES.length]

    const handleWishlist = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(toggleWishlist(product._id))
    }

    return (
        <div className='group overflow-hidden bg-white border border-black hover:shadow-md transition-all duration-300'>
            <Link href={WEBSITE_PRODUCT_DETAILS(product.slug)}>
                <div className='relative overflow-hidden'>
                    {/* Status badge */}
                    <span className='absolute top-2 left-2 z-10 bg-black/80 text-white text-[9px] font-bold px-2 py-0.5 tracking-widest'>
                        {badge}
                    </span>

                    {/* Discount badge */}
                    {disc > 0 && (
                        <span className='absolute bottom-8 left-2 z-10 bg-primary text-white text-[9px] font-bold px-2 py-0.5'>
                            -{disc}%
                        </span>
                    )}

                    {/* Heart button */}
                    <button
                        type='button'
                        onClick={handleWishlist}
                        className={`absolute top-2 right-2 z-10 w-7 h-7 flex items-center justify-center transition-all duration-200 shadow ${isWishlisted ? 'bg-primary text-white' : 'bg-white/90 text-gray-400 hover:bg-white hover:text-primary'}`}
                        aria-label='Add to wishlist'
                    >
                        {isWishlisted ? <FaHeart size={13} /> : <FiHeart size={13} />}
                    </button>

                    <img
                        src={imgSrc}
                        alt={product?.media?.[0]?.alt || product?.name}
                        className='w-full lg:h-[360px] sm:h-[300px] h-[240px] object-cover object-top group-hover:scale-105 transition-transform duration-500'
                    />

                    {/* Quick view overlay */}
                    <div className='absolute bottom-0 left-0 right-0 bg-black/65 text-white text-xs font-semibold py-2.5 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-300 tracking-wide'>
                        Quick View
                    </div>
                </div>
                <div className='p-2'>
                    <h4 className='text-sm font-semibold text-gray-800 line-clamp-2 mb-1 group-hover:text-primary transition-colors'>
                        {product?.name}
                    </h4>
                    <div className='flex items-center gap-1.5 mb-2'>
                        <div className='flex items-center gap-0.5'>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <IoStar key={i} size={11} className='text-amber-400' />
                            ))}
                        </div>
                        <span className='text-[10px] text-gray-400'>(74)</span>
                    </div>
                    <p className='flex items-center gap-2 text-sm'>
                        <span className='font-bold text-gray-900'>
                            {product?.sellingPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                        </span>
                        {disc > 0 && (
                            <span className='line-through text-gray-400 text-xs'>
                                {product?.mrp.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            </span>
                        )}
                    </p>
                </div>
            </Link>
        </div>
    )
}

export default ProductBox
