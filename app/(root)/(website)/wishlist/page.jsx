'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { syncWishlist } from '@/store/reducer/wishlistReducer'
import axios from 'axios'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { FiHeart } from 'react-icons/fi'
import WebsiteBreadcrumb from '@/components/Application/Website/WebsiteBreadcrumb'
import ProductBox from '@/components/Application/Website/ProductBox'

const breadcrumb = {
    title: 'My Wishlist',
    links: [{ label: 'Wishlist' }]
}

const WishlistPage = () => {
    const dispatch = useDispatch()
    const wishlistIds = useSelector(store => store.wishlistStore?.items || [])

    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)

    // fetch the full product docs for whatever ids are currently saved
    useEffect(() => {
        let ignore = false

        const load = async () => {
            if (wishlistIds.length === 0) {
                setProducts([])
                setLoading(false)
                return
            }
            setLoading(true)
            try {
                const { data } = await axios.post('/api/product/wishlist', { ids: wishlistIds })
                if (!ignore && data.success) {
                    setProducts(data.data)
                    // drop saved ids whose product no longer exists / was deleted
                    if (data.data.length !== wishlistIds.length) {
                        dispatch(syncWishlist(data.data.map(p => p._id)))
                    }
                }
            } catch {
                if (!ignore) setProducts([])
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        load()
        return () => { ignore = true }
        // re-run whenever the set of ids changes (add elsewhere, remove here)
    }, [wishlistIds.join(',')])

    // keep display in sync with instant redux removals
    const visibleProducts = useMemo(
        () => products.filter(p => wishlistIds.includes(p._id)),
        [products, wishlistIds]
    )

    return (
        <div>
            <WebsiteBreadcrumb props={breadcrumb} />
            <div className='lg:px-32 px-5 py-12'>
                <h1 className='text-3xl font-light mb-2'>
                    My <span className='font-bold'>Wishlist</span>
                </h1>
                <p className='text-gray-500 text-sm mb-8'>
                    {wishlistIds.length} {wishlistIds.length === 1 ? 'item' : 'items'} saved
                </p>

                {loading ? (
                    <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
                        {Array.from({ length: Math.min(wishlistIds.length || 4, 8) }).map((_, i) => (
                            <div key={i} className='animate-pulse border border-black bg-white'>
                                <div className='w-full lg:h-[360px] sm:h-[300px] h-[240px] bg-gray-200' />
                                <div className='p-2 space-y-2'>
                                    <div className='h-3 bg-gray-200 rounded w-3/4' />
                                    <div className='h-3 bg-gray-200 rounded w-1/2' />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : visibleProducts.length === 0 ? (
                    <div className='text-center py-20'>
                        <FiHeart size={64} className='text-gray-200 mx-auto mb-4' />
                        <h2 className='text-xl font-semibold text-gray-500 mb-2'>Your wishlist is empty</h2>
                        <p className='text-gray-400 text-sm mb-6'>Save products you love by clicking the heart icon</p>
                        <Link href={WEBSITE_SHOP} className='bg-primary text-white px-8 py-3 font-semibold text-sm hover:bg-primary/90 transition-colors inline-block'>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
                        {visibleProducts.map((product, index) => (
                            <ProductBox key={product._id} product={product} index={index} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default WishlistPage
