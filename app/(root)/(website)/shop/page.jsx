'use client'
import Filter from '@/components/Application/Website/Filter'
import { WEBSITE_SHOP, WEBSITE_HOME } from '@/routes/WebsiteRoute'
import React, { useState } from 'react'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { sortings } from '@/lib/utils'
import axios from 'axios'
import { useSearchParams } from 'next/navigation'
import { useInfiniteQuery } from '@tanstack/react-query'
import ProductBox from '@/components/Application/Website/ProductBox'
import ButtonLoading from '@/components/Application/ButtonLoading'
import { SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'

const Shop = () => {
    const rawParams = useSearchParams()
    const searchParams = rawParams.toString()
    const searchQuery = rawParams.get('q') || ''
    const [limit] = useState(12)
    const [sorting, setSorting] = useState('default_sorting')
    const [isMobileFilter, setIsMobileFilter] = useState(false)

    const fetchProduct = async (pageParam) => {
        const { data } = await axios.get(`/api/shop?page=${pageParam}&limit=${limit}&sort=${sorting}&${searchParams}`)
        if (!data.success) return { products: [], nextPage: null }
        return data.data
    }

    const { error, data, isFetching, fetchNextPage, hasNextPage } = useInfiniteQuery({
        queryKey: ['products', limit, sorting, searchParams],
        queryFn: async ({ pageParam }) => await fetchProduct(pageParam),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined
    })

    const allProducts = data?.pages.flatMap(p => p.products || []) || []

    return (
        <div className='min-h-screen bg-[#fdf8f5]'>
            {/* Breadcrumb */}
            <div className='bg-white border-b'>
                <div className='lg:px-32 px-4 py-4 flex items-center gap-2 text-sm text-gray-500'>
                    <Link href={WEBSITE_HOME} className='hover:text-primary'>Home</Link>
                    <span>/</span>
                    <span className='text-gray-800 font-medium'>Shop</span>
                </div>
            </div>

            <div className='lg:px-32 px-4 py-8'>
                {/* Header row */}
                <div className='flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6'>
                    <div>
                        {searchQuery ? (
                            <>
                                <h1 className='text-base sm:text-2xl font-light'>
                                    Results for <span className='font-bold'>&ldquo;{searchQuery}&rdquo;</span>
                                </h1>
                                <p className='text-xs sm:text-sm text-gray-500 mt-1'>{allProducts.length} products found</p>
                            </>
                        ) : (
                            <>
                                <h1 className='text-base sm:text-2xl font-light'>
                                    Our <span className='font-semibold'>Collection</span>
                                </h1>
                                <p className='text-xs sm:text-sm text-gray-500 mt-1'>{allProducts.length} products found</p>
                            </>
                        )}
                    </div>
                    <div className='flex items-center gap-3'>
                        <button
                            onClick={() => setIsMobileFilter(true)}
                            className='lg:hidden flex items-center gap-2 border border-gray-300  px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary transition-colors'
                        >
                            <SlidersHorizontal size={16} />
                            Filter
                        </button>
                        <Select value={sorting} onValueChange={setSorting}>
                            <SelectTrigger className='w-[130px] sm:w-[160px] bg-white text-xs sm:text-sm'>
                                <SelectValue placeholder='Default Sorting' />
                            </SelectTrigger>
                            <SelectContent>
                                {sortings.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className='lg:flex gap-8'>
                    {/* Desktop Filter Sidebar */}
                    <div className='hidden lg:block w-64 shrink-0'>
                        <div className='sticky top-20 bg-white  border border-gray-100 p-5 shadow-sm'>
                            <h3 className='font-semibold text-sm uppercase tracking-wider text-gray-700 mb-4'>Filter</h3>
                            <Filter />
                        </div>
                    </div>

                    {/* Mobile Filter Sheet */}
                    <Sheet open={isMobileFilter} onOpenChange={() => setIsMobileFilter(false)}>
                        <SheetContent side='left'>
                            <SheetHeader className='border-b pb-3'>
                                <SheetTitle>Filter</SheetTitle>
                            </SheetHeader>
                            <div className='p-4 overflow-auto h-[calc(100vh-80px)]'>
                                <Filter />
                            </div>
                        </SheetContent>
                    </Sheet>

                    {/* Products */}
                    <div className='flex-1'>
                        {error && (
                            <div className='text-center py-20 text-red-500 text-sm'>{error.message}</div>
                        )}
                        {!isFetching && allProducts.length === 0 && (
                            <div className='text-center py-20'>
                                <p className='text-gray-400 text-lg'>No products found.</p>
                                <Link href={WEBSITE_SHOP} className='text-primary text-sm underline mt-2 inline-block'>Clear filters</Link>
                            </div>
                        )}
                        <div className='grid xl:grid-cols-4 lg:grid-cols-3 sm:grid-cols-3 grid-cols-2 gap-4'>
                            {allProducts.map(product => (
                                <ProductBox key={product._id} product={product} />
                            ))}
                        </div>
                        {hasNextPage && (
                            <div className='flex justify-center mt-10'>
                                <ButtonLoading
                                    type='button'
                                    loading={isFetching}
                                    onClick={() => fetchNextPage()}
                                    text='Load More'
                                    className='px-10  border border-primary text-primary bg-transparent hover:bg-primary hover:text-white transition-colors'
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Shop
