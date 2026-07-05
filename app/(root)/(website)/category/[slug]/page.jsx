'use client'
import React, { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useInfiniteQuery } from '@tanstack/react-query'
import axios from 'axios'
import Link from 'next/link'
import ProductBox from '@/components/Application/Website/ProductBox'
import ButtonLoading from '@/components/Application/ButtonLoading'
import { SlidersHorizontal } from 'lucide-react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { sortings } from '@/lib/utils'

const CATEGORY_META = {
    'uncovered-xorai': {
        title: 'Uncovered Xorai',
        subtitle: 'Sacred Assamese offering plates, handcrafted in bell metal by master artisans of Sarthebari.',
        bg: 'from-amber-950/80 to-amber-900/60',
        img: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1600&h=600&fit=crop&q=80',
    },
    'premium-handloom': {
        title: 'Premium Handloom',
        subtitle: 'Exquisite handwoven textiles from Assam — where every thread carries a story of tradition.',
        bg: 'from-stone-900/80 to-stone-800/60',
        img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1600&h=600&fit=crop&q=80',
    },
    'miniature-xorai': {
        title: 'Miniature Xorai',
        subtitle: 'Delicate miniature versions of the iconic Xorai — perfect as home décor and collectibles.',
        bg: 'from-zinc-900/80 to-zinc-800/60',
        img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600&h=600&fit=crop&q=80',
    },
    'budget-gamusa': {
        title: 'Budget Gamusa',
        subtitle: 'The pride of Assam — traditional gamusa in vibrant colours at accessible prices.',
        bg: 'from-red-950/80 to-red-900/60',
        img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=1600&h=600&fit=crop&q=80',
    },
    'bihu-and-gifts': {
        title: 'Bihu & Gifts',
        subtitle: 'Celebrate Assam\'s most beloved festival with curated gift sets and festive essentials.',
        bg: 'from-orange-950/80 to-orange-900/60',
        img: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=1600&h=600&fit=crop&q=80',
    },
    'bell-metal-crafts': {
        title: 'Bell Metal Crafts',
        subtitle: 'Ancient craft of Assam — handcrafted bell metal pieces that are heirlooms in the making.',
        bg: 'from-yellow-950/80 to-yellow-900/60',
        img: 'https://images.unsplash.com/photo-1609862400820-a9cf1eeafc81?w=1600&h=600&fit=crop&q=80',
    },
}

const DEFAULT_META = {
    title: '',
    subtitle: 'Explore our curated collection, handpicked for quality and tradition.',
    bg: 'from-gray-900/80 to-gray-800/60',
    img: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=1600&h=600&fit=crop&q=80',
}

const CategoryPage = () => {
    const { slug } = useParams()
    const [sorting, setSorting] = useState('default_sorting')
    const meta = CATEGORY_META[slug] || { ...DEFAULT_META, title: slug?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Category' }

    const fetchProducts = async ({ pageParam = 0 }) => {
        const { data } = await axios.get(`/api/shop?page=${pageParam}&limit=12&sort=${sorting}&category=${slug}`)
        if (!data.success) return { products: [], nextPage: null }
        return data.data
    }

    const { data, isFetching, fetchNextPage, hasNextPage } = useInfiniteQuery({
        queryKey: ['category', slug, sorting],
        queryFn: fetchProducts,
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    })

    const allProducts = data?.pages.flatMap(p => p.products || []) || []

    return (
        <div className='min-h-screen bg-[#fdf8f5]'>
            {/* Hero */}
            <div className='relative h-40 lg:h-52 overflow-hidden'>
                <img
                    src={meta.img}
                    alt={meta.title}
                    className='absolute inset-0 w-full h-full object-cover'
                />
                <div className={`absolute inset-0 bg-gradient-to-r ${meta.bg}`} />
                <div className='relative z-10 h-full flex flex-col justify-end lg:px-32 px-6 pb-10'>
                    <nav className='flex items-center gap-2 text-white/60 text-xs mb-3'>
                        <Link href='/' className='hover:text-white transition-colors'>Home</Link>
                        <span>/</span>
                        <span className='text-white'>{meta.title}</span>
                    </nav>
                    <h1 className='text-4xl lg:text-5xl font-bold text-white tracking-tight'>{meta.title}</h1>
                    <p className='text-white/80 mt-2 text-sm lg:text-base max-w-xl'>{meta.subtitle}</p>
                </div>
            </div>

            {/* Divider + count row */}
            <div className='bg-white border-b'>
                <div className='lg:px-32 px-4 py-4 flex items-center justify-between'>
                    <p className='text-sm text-gray-500'>
                        {!isFetching ? `${allProducts.length} product${allProducts.length !== 1 ? 's' : ''}` : 'Loading...'}
                    </p>
                    <Select value={sorting} onValueChange={setSorting}>
                        <SelectTrigger className='w-[160px] bg-white text-sm'>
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

            {/* Products */}
            <div className='lg:px-32 px-4 py-10'>
                {!isFetching && allProducts.length === 0 ? (
                    <div className='text-center py-20'>
                        <p className='text-gray-400 text-lg mb-4'>No products in this category yet.</p>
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

export default CategoryPage
