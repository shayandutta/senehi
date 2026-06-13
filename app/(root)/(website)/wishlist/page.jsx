'use client'
import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { removeFromWishlist } from '@/store/reducer/wishlistReducer'
import Link from 'next/link'
import { WEBSITE_PRODUCT_DETAILS, WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { FiHeart, FiTrash2 } from 'react-icons/fi'
import { IoStar } from 'react-icons/io5'
import WebsiteBreadcrumb from '@/components/Application/Website/WebsiteBreadcrumb'

const breadcrumb = {
    title: 'My Wishlist',
    links: [{ label: 'Wishlist' }]
}

const WishlistPage = () => {
    const dispatch = useDispatch()
    const wishlistIds = useSelector(store => store.wishlistStore?.items || [])

    return (
        <div>
            <WebsiteBreadcrumb props={breadcrumb} />
            <div className='lg:px-32 px-5 py-12'>
                <h1 className='text-3xl font-light mb-2'>
                    My <span className='font-bold'>Wishlist</span>
                </h1>
                <p className='text-gray-500 text-sm mb-8'>{wishlistIds.length} {wishlistIds.length === 1 ? 'item' : 'items'} saved</p>

                {wishlistIds.length === 0 ? (
                    <div className='text-center py-20'>
                        <FiHeart size={64} className='text-gray-200 mx-auto mb-4' />
                        <h2 className='text-xl font-semibold text-gray-500 mb-2'>Your wishlist is empty</h2>
                        <p className='text-gray-400 text-sm mb-6'>Save products you love by clicking the heart icon</p>
                        <Link href={WEBSITE_SHOP} className='bg-primary text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-primary/90 transition-colors inline-block'>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className='text-center py-10'>
                        <p className='text-gray-500 text-sm mb-6'>You have {wishlistIds.length} wishlisted items. Visit the shop to view them.</p>
                        <Link href={WEBSITE_SHOP} className='bg-primary text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-primary/90 transition-colors inline-block'>
                            Browse Shop
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}

export default WishlistPage
