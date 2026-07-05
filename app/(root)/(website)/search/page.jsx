'use client'
import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useInfiniteQuery } from '@tanstack/react-query'
import axios from 'axios'
import Link from 'next/link'
import ProductBox from '@/components/Application/Website/ProductBox'
import ButtonLoading from '@/components/Application/ButtonLoading'
import { IoSearchOutline } from 'react-icons/io5'

const Search = () => {
    const rawParams = useSearchParams()
    const query = rawParams.get('q') || ''

    const fetchProducts = async ({ pageParam = 0 }) => {
        const { data } = await axios.get(`/api/shop?page=${pageParam}&limit=12&sort=default_sorting&q=${encodeURIComponent(query)}`)
        if (!data.success) return { products: [], nextPage: null }
        return data.data
    }

    const { data, isFetching, fetchNextPage, hasNextPage } = useInfiniteQuery({
        queryKey: ['search', query],
        queryFn: fetchProducts,
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
        enabled: !!query,
    })

    const allProducts = data?.pages.flatMap(p => p.products || []) || []
    const totalCount = allProducts.length

    if (!query) {
        return (
            <div className='min-h-screen bg-[#fdf8f5] flex items-center justify-center'>
                <div className='text-center'>
                    <IoSearchOutline size={48} className='text-gray-300 mx-auto mb-4' />
                    <p className='text-gray-400 text-lg'>Start typing to search products</p>
                </div>
            </div>
        )
    }

    return (
        <div className='min-h-screen bg-[#fdf8f5]'>
            {/* Hero strip */}
            <div className='bg-white border-b'>
                <div className='lg:px-32 px-4 py-10'>
                    <p className='text-xs font-bold tracking-[0.2em] text-gray-400 uppercase mb-2'>Search Results</p>
                    {!isFetching && totalCount === 0 ? (
                        <>
                            <h1 className='text-3xl font-light text-gray-900'>
                                Nothing found for <span className='font-bold'>&ldquo;{query}&rdquo;</span>
                            </h1>
                            <p className='text-gray-500 mt-2 text-sm'>Try different keywords or browse our categories below.</p>
                        </>
                    ) : (
                        <>
                            <h1 className='text-3xl font-light text-gray-900'>
                                Results for <span className='font-bold'>&ldquo;{query}&rdquo;</span>
                            </h1>
                            {!isFetching && (
                                <p className='text-gray-500 mt-2 text-sm'>{totalCount} product{totalCount !== 1 ? 's' : ''} found</p>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className='lg:px-32 px-4 py-10'>
                {!isFetching && totalCount === 0 ? (
                    <div className='text-center py-20'>
                        <p className='text-gray-300 text-6xl mb-6'>:&#40;</p>
                        <p className='text-gray-500 mb-6'>We couldn&apos;t find <strong>&ldquo;{query}&rdquo;</strong> in our inventory.</p>
                        <Link href='/shop' className='inline-block bg-primary text-white px-8 py-3 text-sm font-semibold tracking-wide hover:opacity-90 transition-opacity'>
                            Browse All Products
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className='grid xl:grid-cols-4 lg:grid-cols-3 sm:grid-cols-3 grid-cols-2 gap-4'>
                            {allProducts.map(product => (
                                <ProductBox key={product._id} product={product} />
                            ))}
                            {isFetching && Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className='animate-pulse'>
                                    <div className='aspect-[3/4] bg-gray-200 mb-3' />
                                    <div className='h-3 bg-gray-200 w-3/4 mb-2' />
                                    <div className='h-3 bg-gray-200 w-1/2' />
                                </div>
                            ))}
                        </div>
                        {hasNextPage && (
                            <div className='flex justify-center mt-10'>
                                <ButtonLoading
                                    type='button'
                                    loading={isFetching}
                                    onClick={() => fetchNextPage()}
                                    text='Load More'
                                    className='px-10 border border-primary text-primary bg-transparent hover:bg-primary hover:text-white transition-colors'
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default Search
