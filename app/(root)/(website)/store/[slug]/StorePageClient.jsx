'use client'
import React, { useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import axios from 'axios'
import Link from 'next/link'
import ProductBox from '@/components/Application/Website/ProductBox'
import { WEBSITE_HOME, WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { IoStar } from 'react-icons/io5'
import { LuStore, LuMapPin, LuPhone, LuMail, LuPackage } from 'react-icons/lu'
import ButtonLoading from '@/components/Application/ButtonLoading'

const StorePageClient = ({ initialData, slug }) => {
    const { vendor, avgRating, reviewCount, productCount } = initialData

    const { data, isFetching, fetchNextPage, hasNextPage } = useInfiniteQuery({
        queryKey: ['store-products', slug],
        queryFn: async ({ pageParam = 0 }) => {
            if (pageParam === 0) return initialData
            const res = await axios.get(`/api/store/${slug}?page=${pageParam}&limit=12`)
            return res.data?.data
        },
        initialPageParam: 0,
        getNextPageParam: (last) => last?.nextPage ?? undefined,
        initialData: {
            pages: [initialData],
            pageParams: [0]
        }
    })

    const allProducts = data?.pages.flatMap(p => p.products || []) || []

    return (
        <div className="min-h-screen bg-[#fdf8f5]">
            {/* Breadcrumb */}
            <div className="bg-white border-b">
                <div className="lg:px-32 px-4 py-4 flex items-center gap-2 text-sm text-gray-500">
                    <Link href={WEBSITE_HOME} className="hover:text-primary">Home</Link>
                    <span>/</span>
                    <Link href={WEBSITE_SHOP} className="hover:text-primary">Shop</Link>
                    <span>/</span>
                    <span className="text-gray-800 font-medium">{vendor.storeName}</span>
                </div>
            </div>

            {/* Store Header */}
            <div className="bg-white border-b mb-8">
                {vendor.banner?.url && (
                    <div className="w-full h-48 lg:h-64 overflow-hidden">
                        <img src={vendor.banner.url} alt="Store banner" className="w-full h-full object-cover" />
                    </div>
                )}
                <div className="lg:px-32 px-4 py-6">
                    <div className="flex items-start gap-5 flex-wrap">
                        <div className="w-20 h-20 rounded-full border-4 border-white shadow-md bg-primary/10 flex items-center justify-center shrink-0 -mt-10 relative z-10">
                            {vendor.logo?.url
                                ? <img src={vendor.logo.url} className="w-20 h-20 rounded-full object-cover" alt={vendor.storeName} />
                                : <LuStore size={28} className="text-primary" />
                            }
                        </div>
                        <div className="flex-1 min-w-0">
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">{vendor.storeName}</h1>
                            {avgRating && (
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex items-center gap-0.5">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <IoStar key={i} size={14}
                                                className={i < Math.round(avgRating) ? 'text-amber-400' : 'text-gray-200'} />
                                        ))}
                                    </div>
                                    <span className="text-sm font-semibold text-gray-700">{avgRating.toFixed(1)}</span>
                                    <span className="text-sm text-gray-400">({reviewCount} reviews)</span>
                                </div>
                            )}
                            {vendor.storeDescription && (
                                <p className="text-sm text-gray-600 mb-3 max-w-2xl">{vendor.storeDescription}</p>
                            )}
                            <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                                <span className="flex items-center gap-1"><LuPackage size={12} /> {productCount} products</span>
                                {vendor.contactPhone && <span className="flex items-center gap-1"><LuPhone size={12} /> {vendor.contactPhone}</span>}
                                {vendor.contactEmail && <span className="flex items-center gap-1"><LuMail size={12} /> {vendor.contactEmail}</span>}
                                {vendor.address && <span className="flex items-center gap-1"><LuMapPin size={12} /> {vendor.address}</span>}
                                <span className="flex items-center gap-1">
                                    Selling since {new Date(vendor.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Products grid */}
            <div className="lg:px-32 px-4 pb-16">
                <h2 className="text-lg font-bold text-gray-800 mb-5">All Products</h2>
                {!allProducts.length ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <LuStore size={48} className="mb-3 opacity-30" />
                        <p>No products listed yet.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {allProducts.map((product, i) => (
                                <ProductBox key={product._id} product={product} index={i} />
                            ))}
                        </div>

                        {hasNextPage && (
                            <div className="flex justify-center mt-8">
                                <ButtonLoading
                                    onClick={fetchNextPage}
                                    loading={isFetching}
                                    text={isFetching ? 'Loading...' : 'Load More'}
                                    className="px-8 py-2 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-colors text-sm font-medium"
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default StorePageClient
