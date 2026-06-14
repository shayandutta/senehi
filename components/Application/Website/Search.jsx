'use client'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { IoSearchOutline } from 'react-icons/io5'
import { IoMdClose } from 'react-icons/io'
import Link from 'next/link'
import Footer from './Footer'

const TOP_SEARCHES = ['Saree', 'Lehenga', 'Gown', 'Salwar Suit', 'Kurties', 'Plazzo', 'Sale']

const ProductCard = ({ p, onClose }) => {
    const img = p.media?.[0]?.secure_url || p.media?.[0]?.thumbnail_url
    return (
        <Link href={`/product/${p.slug}`} onClick={onClose} className='group'>
            <div className='aspect-[3/4] overflow-hidden bg-gray-100 mb-2 border border-gray-200'>
                {img ? (
                    <img src={img} alt={p.name} className='w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300' />
                ) : (
                    <div className='w-full h-full bg-gray-200' />
                )}
            </div>
            <p className='text-xs text-gray-800 font-medium line-clamp-2 leading-snug'>{p.name}</p>
            <p className='text-xs text-primary font-bold mt-0.5'>₹{p.sellingPrice?.toLocaleString('en-IN')}</p>
        </Link>
    )
}

const Skeleton = () => (
    <div className='animate-pulse'>
        <div className='aspect-[3/4] bg-gray-100 mb-2' />
        <div className='h-3 bg-gray-100 rounded w-3/4 mb-1' />
        <div className='h-3 bg-gray-100 rounded w-1/2' />
    </div>
)

const Search = ({ isShow, onClose }) => {
    const router = useRouter()
    const [query, setQuery] = useState('')
    const [allProducts, setAllProducts] = useState([])
    const [searchResults, setSearchResults] = useState([])
    const [searching, setSearching] = useState(false)
    const [loadingRec, setLoadingRec] = useState(false)
    const inputRef = useRef(null)
    const mobileInputRef = useRef(null)

    // Load all products on open
    useEffect(() => {
        if (isShow) {
            setTimeout(() => {
                inputRef.current?.focus()
                mobileInputRef.current?.focus()
            }, 100)
            if (!allProducts.length) {
                setLoadingRec(true)
                fetch('/api/shop?limit=40&sort=default_sorting')
                    .then(r => r.json())
                    .then(d => setAllProducts(d?.data?.products || []))
                    .catch(() => {})
                    .finally(() => setLoadingRec(false))
            }
        } else {
            setQuery('')
            setSearchResults([])
        }
    }, [isShow])

    // Debounced search
    useEffect(() => {
        if (!query.trim()) { setSearchResults([]); return }
        const t = setTimeout(() => {
            setSearching(true)
            fetch(`/api/shop?q=${encodeURIComponent(query)}&limit=8`)
                .then(r => r.json())
                .then(d => setSearchResults(d?.data?.products || []))
                .catch(() => {})
                .finally(() => setSearching(false))
        }, 350)
        return () => clearTimeout(t)
    }, [query])

    const handleSearch = (q) => {
        const term = q || query
        if (!term.trim()) return
        router.push(`${WEBSITE_SHOP}?q=${encodeURIComponent(term)}`)
        onClose?.()
    }

    const handleKey = (e) => {
        if (e.key === 'Enter') handleSearch()
        if (e.key === 'Escape') onClose?.()
    }

    const isSearching = query.trim().length > 0
    const topProducts = isSearching ? searchResults : allProducts
    const isLoading = isSearching ? searching : loadingRec

    const searchResultIds = new Set(searchResults.map(p => p._id))
    const youMayLike = isSearching
        ? allProducts.filter(p => !searchResultIds.has(p._id)).slice(0, 8)
        : []

    if (!isShow) return null

    return (
        <>
            {/* DESKTOP overlay */}
            <div className='hidden lg:flex flex-col fixed inset-0 z-[100] bg-white overflow-auto'>
                {/* Search bar */}
                <div className='flex items-center border-b border-gray-200 px-8 py-4 gap-4 sticky top-0 bg-white z-10'>
                    <IoSearchOutline size={22} className='text-gray-400 shrink-0' />
                    <input
                        ref={inputRef}
                        type='text'
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onKeyDown={handleKey}
                        placeholder='Search for products...'
                        className='flex-1 text-lg outline-none text-gray-800 placeholder:text-gray-400'
                    />
                    {query && <button type='button' onClick={() => setQuery('')}><IoMdClose size={20} className='text-gray-400 hover:text-gray-700' /></button>}
                    <button type='button' onClick={onClose} className='p-1 text-gray-400 hover:text-gray-700 ml-2'>
                        <IoMdClose size={24} />
                    </button>
                </div>

                <div className='flex flex-1'>
                    {/* Left: Top Searches */}
                    <div className='w-64 shrink-0 border-r border-gray-100 px-8 py-8'>
                        <p className='text-xs font-black tracking-widest text-gray-500 uppercase mb-4'>Top Searches</p>
                        <div className='flex flex-wrap gap-2'>
                            {TOP_SEARCHES.map(term => (
                                <button key={term} onClick={() => handleSearch(term)}
                                    className='border border-gray-300 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-full hover:border-primary hover:text-primary transition-colors'>
                                    {term}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right */}
                    <div className='flex-1 px-8 py-8'>
                        {/* Recommended / Search Results */}
                        <p className='text-xs font-black tracking-widest text-gray-500 uppercase mb-6'>
                            {isSearching ? `Results for "${query}"` : 'Recommended For You'}
                        </p>
                        <div className='grid grid-cols-4 gap-4 mb-10'>
                            {isLoading
                                ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
                                : topProducts.length > 0
                                    ? topProducts.map(p => <ProductCard key={p._id} p={p} onClose={onClose} />)
                                    : isSearching
                                        ? <p className='col-span-4 text-sm text-gray-400'>No products found for "{query}"</p>
                                        : Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
                            }
                        </div>

                        {/* You May Also Like — only when searching, shows non-matching products */}
                        {isSearching && youMayLike.length > 0 && (
                            <>
                                <p className='text-xs font-black tracking-widest text-gray-500 uppercase mb-6'>You May Also Like</p>
                                <div className='grid grid-cols-4 gap-4'>
                                    {youMayLike.map(p => <ProductCard key={p._id} p={p} onClose={onClose} />)}
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <Footer />
            </div>

            {/* MOBILE: full overlay */}
            <div className='lg:hidden fixed inset-0 z-[100] bg-white flex flex-col'>
                {/* Search bar */}
                <div className='flex items-center border-b border-gray-200 px-4 py-3 gap-3 bg-white sticky top-0'>
                    <button type='button' onClick={onClose} className='p-1 text-gray-500 shrink-0'>
                        <IoMdClose size={22} />
                    </button>
                    <div className='flex items-center gap-2 border border-gray-300 rounded-full px-4 py-2 flex-1'>
                        <IoSearchOutline size={16} className='text-gray-400 shrink-0' />
                        <input
                            ref={mobileInputRef}
                            type='text'
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            onKeyDown={handleKey}
                            placeholder='Search products...'
                            className='flex-1 text-sm outline-none text-gray-800 placeholder:text-gray-400 bg-transparent'
                        />
                        {query && <button type='button' onClick={() => setQuery('')}><IoMdClose size={16} className='text-gray-400' /></button>}
                    </div>
                    <button type='button' onClick={() => handleSearch()} className='bg-primary text-white text-[11px] font-bold px-3 py-2 rounded-full shrink-0'>
                        GO
                    </button>
                </div>

                {/* Scrollable content */}
                <div className='flex-1 overflow-y-auto'>
                    {/* Top searches — only when idle */}
                    {!isSearching && (
                        <div className='px-4 py-4 border-b border-gray-100'>
                            <p className='text-[10px] font-black tracking-widest text-gray-500 uppercase mb-3'>Top Searches</p>
                            <div className='flex flex-wrap gap-2'>
                                {TOP_SEARCHES.map(term => (
                                    <button key={term} onClick={() => handleSearch(term)}
                                        className='border border-gray-300 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-full'>
                                        {term}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className='px-4 py-4'>
                        <p className='text-[10px] font-black tracking-widest text-gray-500 uppercase mb-4'>
                            {isSearching ? `Results for "${query}"` : 'Recommended For You'}
                        </p>
                        <div className='grid grid-cols-2 gap-3'>
                            {isLoading
                                ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
                                : topProducts.length > 0
                                    ? topProducts.map(p => <ProductCard key={p._id} p={p} onClose={onClose} />)
                                    : isSearching
                                        ? <p className='col-span-2 text-sm text-gray-400 py-4'>No products found</p>
                                        : Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
                            }
                        </div>

                        {isSearching && (
                            <>
                                <p className='text-[10px] font-black tracking-widest text-gray-500 uppercase mt-6 mb-4'>You May Also Like</p>
                                <div className='grid grid-cols-2 gap-3'>
                                    {loadingRec
                                        ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
                                        : youMayLike.length > 0
                                            ? youMayLike.map(p => <ProductCard key={p._id} p={p} onClose={onClose} />)
                                            : null
                                    }
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default Search
