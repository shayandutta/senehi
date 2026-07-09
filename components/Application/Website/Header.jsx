'use client'
import { USER_DASHBOARD, WEBSITE_HOME } from '@/routes/WebsiteRoute'
import Link from 'next/link'
import React, { useState, useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { IoIosSearch } from 'react-icons/io'
import { IoSearchOutline, IoTrendingUpOutline } from 'react-icons/io5'
import Cart from './Cart'
import { VscAccount } from 'react-icons/vsc'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '@/store/reducer/authReducer'
import { clearWishlist } from '@/store/reducer/wishlistReducer'
import axios from 'axios'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import userIcon from '@/public/assets/images/user.png'
import { IoMdClose } from 'react-icons/io'
import { HiMiniBars3 } from 'react-icons/hi2'
import { LuChevronDown } from 'react-icons/lu'
import { FiHeart } from 'react-icons/fi'
import LoginModal from './LoginModal'
import Search from './Search'

const categories = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai', img: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=80&h=80&fit=crop&q=80' },
    { name: 'Premium Handloom', slug: 'premium-handloom', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=80&h=80&fit=crop&q=80' },
    { name: 'Miniature Xorai', slug: 'miniature-xorai', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=80&h=80&fit=crop&q=80' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa', img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=80&h=80&fit=crop&q=80' },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts', img: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=80&h=80&fit=crop&q=80' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts', img: 'https://images.unsplash.com/photo-1609862400820-a9cf1eeafc81?w=80&h=80&fit=crop&q=80' },
]

const TRENDING = ['Xorai', 'Gamusa', 'Bell Metal', 'Bihu Gifts', 'Handloom', 'Miniature']

const SearchBar = ({ transparent, onMobileSearchOpen }) => {
    const router = useRouter()
    const [query, setQuery] = useState('')
    const [open, setOpen] = useState(false)
    const wrapRef = useRef(null)

    useEffect(() => {
        const handler = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    const submit = (q) => {
        const term = q || query
        if (!term.trim()) return
        setOpen(false)
        setQuery('')
        router.push(`/search?q=${encodeURIComponent(term.trim())}`)
    }

    const handleKey = (e) => {
        if (e.key === 'Enter') submit()
        if (e.key === 'Escape') setOpen(false)
    }

    return (
        <>
            {/* Desktop search bar */}
            <div ref={wrapRef} className='relative hidden lg:block w-full'>
                <div
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-md border transition-all duration-200 cursor-text ${
                        open
                            ? 'bg-white border-gray-300 shadow-md'
                            : transparent
                                ? 'bg-white/15 border-white/30 hover:bg-white/20'
                                : 'bg-gray-100 border-transparent hover:bg-gray-200'
                    }`}
                    onClick={() => setOpen(true)}
                >
                    <IoSearchOutline size={16} className={transparent && !open ? 'text-white/70' : 'text-gray-400'} />
                    <input
                        type='text'
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onFocus={() => setOpen(true)}
                        onKeyDown={handleKey}
                        placeholder='Search products...'
                        className={`flex-1 bg-transparent outline-none text-sm ${
                            transparent && !open ? 'text-white placeholder:text-white/60' : 'text-gray-800 placeholder:text-gray-400'
                        }`}
                    />
                    {query && (
                        <button type='button' onClick={(e) => { e.stopPropagation(); setQuery('') }}>
                            <IoMdClose size={14} className='text-gray-400 hover:text-gray-600' />
                        </button>
                    )}
                </div>

                {/* Dropdown */}
                {open && (
                    <div className='absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-[200]' style={{ minWidth: '380px' }}>
                        {/* Trending */}
                        <div className='px-5 pt-5 pb-3'>
                            <div className='flex items-center gap-2 mb-3'>
                                <IoTrendingUpOutline size={14} className='text-gray-400' />
                                <span className='text-[10px] font-black tracking-[0.2em] text-gray-400 uppercase'>Trending</span>
                            </div>
                            <div className='flex flex-wrap gap-2'>
                                {TRENDING.map(term => (
                                    <button
                                        key={term}
                                        type='button'
                                        onMouseDown={(e) => { e.preventDefault(); submit(term) }}
                                        className='text-xs font-medium px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-primary hover:text-white transition-colors'
                                    >
                                        ↗ {term}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className='h-px bg-gray-100 mx-5' />

                        {/* Categories */}
                        <div className='px-5 py-4'>
                            <span className='text-[10px] font-black tracking-[0.2em] text-gray-400 uppercase block mb-3'>Categories</span>
                            <div className='grid grid-cols-3 gap-2'>
                                {categories.map(cat => (
                                    <Link
                                        key={cat.slug}
                                        href={`/category/${cat.slug}`}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => setOpen(false)}
                                        className='flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 transition-colors group'
                                    >
                                        <div className='w-10 h-10 rounded-lg overflow-hidden shrink-0'>
                                            <img src={cat.img} alt={cat.name} className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-300' />
                                        </div>
                                        <span className='text-[11px] font-medium text-gray-700 leading-tight'>{cat.name}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {query.trim() && (
                            <>
                                <div className='h-px bg-gray-100 mx-5' />
                                <div className='px-5 py-3'>
                                    <button
                                        type='button'
                                        onMouseDown={(e) => { e.preventDefault(); submit() }}
                                        className='flex items-center gap-2 text-sm text-primary font-semibold hover:underline'
                                    >
                                        <IoSearchOutline size={14} />
                                        Search for &ldquo;{query}&rdquo;
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Mobile search icon */}
            <button
                type='button'
                className='lg:hidden'
                onClick={onMobileSearchOpen}
            >
                <IoIosSearch size={24} className={transparent ? 'text-white' : 'text-gray-800'} />
            </button>
        </>
    )
}

const Header = () => {
    const auth = useSelector(store => store.authStore.auth)
    const wishlistItems = useSelector(store => store.wishlistStore?.items || [])
    const dispatch = useDispatch()
    const router = useRouter()
    const [isMobileMenu, setIsMobileMenu] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [loginModalMessage, setLoginModalMessage] = useState('')
    const [loginModalSource, setLoginModalSource] = useState(null)
    const [scrolled, setScrolled] = useState(false)
    const [showUserMenu, setShowUserMenu] = useState(false)
    const userMenuRef = useRef(null)
    const pathname = usePathname()
    const isHome = pathname === '/'

    useEffect(() => {
        const handler = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    const handleLogout = async () => {
        try { await axios.post('/api/auth/logout') } catch {}
        dispatch(logout())
        dispatch(clearWishlist())
        setShowUserMenu(false)
        router.push('/')
    }

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 80)
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    useEffect(() => {
        const handler = (e) => {
            setLoginModalMessage(e.detail?.message || '')
            setLoginModalSource(e.detail?.source || null)
            setShowLoginModal(true)
        }
        window.addEventListener('openLoginModal', handler)
        return () => window.removeEventListener('openLoginModal', handler)
    }, [])

    const transparent = isHome && !scrolled
    const ic = transparent ? 'text-white hover:text-white/70' : 'text-gray-800 hover:text-primary'

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${transparent ? 'bg-[oklch(0.25_0.08_25)]' : 'bg-white shadow-sm'}`}
                style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
            >
                <div className='lg:px-10 px-4'>
                    {/* DESKTOP layout: 3 equal columns */}
                    <div className='hidden lg:flex items-center'>
                        {/* LEFT col */}
                        <div className='flex items-center gap-4 flex-1'>
                            <button type='button' className={`flex items-center gap-1.5 transition-colors ${ic}`} onClick={() => setIsMobileMenu(true)}>
                                <HiMiniBars3 size={26} />
                                <span className='text-sm font-bold tracking-[0.15em]'>MENU</span>
                            </button>
                            <Link href={WEBSITE_HOME}>
                                <img src='/assets/senehi/main%20logo.png' alt='Senehi' className='h-20 w-auto object-contain' />
                            </Link>
                        </div>

                        {/* CENTER col: search */}
                        <div className='flex-[2] flex justify-center px-4'>
                            <SearchBar transparent={transparent} onMobileSearchOpen={() => setShowSearch(true)} />
                        </div>

                        {/* RIGHT col */}
                        <div className='flex items-center gap-5 flex-1 justify-end'>
                            <Link href='/shop' className={`text-sm font-semibold tracking-wide transition-colors ${ic}`}>Shop</Link>
                            <Link href='/about-us' className={`text-sm font-semibold tracking-wide transition-colors ${ic}`}>About</Link>
                            <Link href='/wishlist' className='relative'>
                                <FiHeart className={`transition-colors ${ic}`} size={21} />
                                {wishlistItems.length > 0 && (
                                    <span className='absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center'>
                                        {wishlistItems.length}
                                    </span>
                                )}
                            </Link>
                            <Cart light={transparent} />
                            {!auth ? (
                                <button type='button' onClick={() => setShowLoginModal(true)}>
                                    <VscAccount className={`transition-colors ${ic}`} size={22} />
                                </button>
                            ) : (
                                <div ref={userMenuRef} className='relative'>
                                    <button type='button' onClick={() => setShowUserMenu(v => !v)}>
                                        <Avatar className='w-8 h-8'><AvatarImage src={auth?.avatar?.url || userIcon.src} /></Avatar>
                                    </button>
                                    {showUserMenu && (
                                        <div className='absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-[300]'>
                                            <Link href={USER_DASHBOARD} onClick={() => setShowUserMenu(false)} className='flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors'>My Account</Link>
                                            <div className='h-px bg-gray-100' />
                                            <button type='button' onClick={handleLogout} className='w-full text-left flex items-center px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors font-medium'>Logout</button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* MOBILE layout: original design */}
                    <div className='flex lg:hidden items-center'>
                        {/* Left: Menu + Search */}
                        <div className='flex items-center gap-5 flex-1'>
                            <button type='button' className={`flex items-center gap-1.5 transition-colors ${ic}`} onClick={() => setIsMobileMenu(true)}>
                                <HiMiniBars3 size={26} />
                                <span className='text-sm font-bold tracking-[0.15em] hidden sm:block'>MENU</span>
                            </button>
                            <button type='button' className={`flex items-center gap-1.5 transition-colors ${ic}`} onClick={() => setShowSearch(true)}>
                                <IoIosSearch size={26} />
                                <span className='text-sm font-bold tracking-[0.15em] hidden sm:block'>SEARCH</span>
                            </button>
                        </div>
                        {/* Center: Logo */}
                        <div className='flex-shrink-0'>
                            <Link href={WEBSITE_HOME}>
                                <img src='/assets/senehi/main%20logo.png' alt='Senehi' className='h-20 w-auto object-contain' />
                            </Link>
                        </div>
                        {/* Right: Heart, Cart, User */}
                        <div className='flex items-center gap-4 flex-1 justify-end'>
                            <Link href='/wishlist' className='relative'>
                                <FiHeart className={`transition-colors ${ic}`} size={21} />
                                {wishlistItems.length > 0 && (
                                    <span className='absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center'>
                                        {wishlistItems.length}
                                    </span>
                                )}
                            </Link>
                            <Cart light={transparent} />
                            {!auth ? (
                                <button type='button' onClick={() => setShowLoginModal(true)}>
                                    <VscAccount className={`transition-colors ${ic}`} size={22} />
                                </button>
                            ) : (
                                <button type='button' onClick={handleLogout}>
                                    <Avatar className='w-8 h-8'><AvatarImage src={auth?.avatar?.url || userIcon.src} /></Avatar>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile slide-out nav */}
                <nav className={`fixed z-[60] top-0 w-[85vw] max-w-sm h-screen bg-white transition-all duration-300 shadow-2xl overflow-y-auto flex flex-col ${isMobileMenu ? 'left-0' : '-left-full'}`}>
                    <div className='flex items-center justify-between px-5 py-5 border-b border-gray-100'>
                        <div>
                            <p className='text-xl font-black text-gray-900 tracking-wide'>HI, THERE</p>
                            <div className='flex items-center gap-3 mt-1'>
                                {!auth ? (
                                    <>
                                        <button onClick={() => { setIsMobileMenu(false); setShowLoginModal(true) }} className='text-sm font-bold text-primary tracking-wide'>LOGIN</button>
                                        <span className='text-gray-300'>|</span>
                                        <button onClick={() => { setIsMobileMenu(false); setShowLoginModal(true) }} className='text-sm font-bold text-primary tracking-wide'>SIGN UP</button>
                                    </>
                                ) : (
                                    <Link href={USER_DASHBOARD} onClick={() => setIsMobileMenu(false)} className='text-sm font-bold text-primary tracking-wide'>My Account</Link>
                                )}
                            </div>
                        </div>
                        <button type='button' onClick={() => setIsMobileMenu(false)} className='p-1'>
                            <IoMdClose size={24} className='text-gray-500' />
                        </button>
                    </div>

                    <ul className='flex-1'>
                        {categories.map(cat => (
                            <li key={cat.slug}>
                                <Link
                                    href={`/category/${cat.slug}`}
                                    onClick={() => setIsMobileMenu(false)}
                                    className='flex items-center gap-4 px-5 py-3.5 border-b border-gray-100 hover:bg-gray-50 transition-colors'
                                >
                                    <div className='w-12 h-12 overflow-hidden shrink-0 bg-gray-100'>
                                        <img src={cat.img} alt={cat.name} className='w-full h-full object-cover' />
                                    </div>
                                    <span className='flex-1 text-[15px] font-medium text-gray-800'>{cat.name}</span>
                                    <LuChevronDown size={16} className='text-gray-400 -rotate-90 shrink-0' />
                                </Link>
                            </li>
                        ))}
                        <li>
                            <Link href='/about-us' onClick={() => setIsMobileMenu(false)} className='flex items-center justify-between px-5 py-4 border-b border-gray-100 hover:bg-gray-50'>
                                <span className='text-[15px] font-medium text-gray-800'>About Us</span>
                                <LuChevronDown size={16} className='text-gray-400 -rotate-90' />
                            </Link>
                        </li>
                    </ul>
                </nav>
                {isMobileMenu && (
                    <div className='fixed inset-0 bg-black/50 z-[55]' onClick={() => setIsMobileMenu(false)} />
                )}

                {/* Mobile full-screen search overlay */}
                <Search isShow={showSearch} onClose={() => setShowSearch(false)} />
            </header>

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => {
                    if (loginModalSource === 'auto') localStorage.setItem('login_popup_dismissed', '1')
                    setShowLoginModal(false)
                    setLoginModalMessage('')
                    setLoginModalSource(null)
                }}
                message={loginModalMessage}
            />
        </>
    )
}

export default Header
