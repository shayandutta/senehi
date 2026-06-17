'use client'
import { USER_DASHBOARD, WEBSITE_HOME, WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import Link from 'next/link'
import React, { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { IoIosSearch } from 'react-icons/io'
import Cart from './Cart'
import { VscAccount } from 'react-icons/vsc'
import { useSelector } from 'react-redux'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import userIcon from '@/public/assets/images/user.png'
import { IoMdClose } from 'react-icons/io'
import { HiMiniBars3 } from 'react-icons/hi2'
import { LuChevronDown } from 'react-icons/lu'
import { FiHeart } from 'react-icons/fi'
import Search from './Search'
import LoginModal from './LoginModal'

const categories = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai', img: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=80&h=80&fit=crop&q=80' },
    { name: 'Premium Handloom', slug: 'premium-handloom', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=80&h=80&fit=crop&q=80' },
    { name: 'Miniature Xorai', slug: 'miniature-xorai', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=80&h=80&fit=crop&q=80' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa', img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=80&h=80&fit=crop&q=80' },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts', img: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=80&h=80&fit=crop&q=80' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts', img: 'https://images.unsplash.com/photo-1609862400820-a9cf1eeafc81?w=80&h=80&fit=crop&q=80' },
]

const Header = () => {
    const auth = useSelector(store => store.authStore.auth)
    const wishlistItems = useSelector(store => store.wishlistStore?.items || [])
    const [isMobileMenu, setIsMobileMenu] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [shopOpen, setShopOpen] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [loginModalMessage, setLoginModalMessage] = useState('')
    const [loginModalSource, setLoginModalSource] = useState(null)
    const [scrolled, setScrolled] = useState(false)
    const pathname = usePathname()
    const isHome = pathname === '/'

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
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${transparent ? 'bg-gradient-to-b from-black/40 to-transparent' : 'bg-white shadow-sm'}`}
                style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
            >
                <div className='lg:px-10 px-4'>
                    <div className='flex items-center'>

                        {/* LEFT: Menu + Search */}
                        <div className='flex items-center gap-5 flex-1'>
                            <button type='button' className={`flex items-center gap-1.5 transition-colors ${ic}`} onClick={() => setIsMobileMenu(true)}>
                                <HiMiniBars3 size={26} />
                                <span className='text-sm font-bold tracking-[0.15em] hidden sm:block'>MENU</span>
                            </button>
                            <button type='button' className={`flex items-center gap-1.5 transition-colors ${ic}`} onClick={() => setShowSearch(s => !s)}>
                                <IoIosSearch size={26} />
                                <span className='text-sm font-bold tracking-[0.15em] hidden sm:block'>SEARCH</span>
                            </button>
                        </div>

                        {/* CENTER: Logo */}
                        <div className='flex-shrink-0'>
                            <Link href={WEBSITE_HOME}>
                                <img
                                    src='/assets/senehi/main%20logo.png'
                                    alt='Senehi'
                                    className='h-20 w-auto object-contain'
                                />
                            </Link>
                        </div>

                        {/* RIGHT: Heart, Cart, User */}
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
                                <Link href={USER_DASHBOARD}>
                                    <Avatar className='w-8 h-8'><AvatarImage src={auth?.avatar?.url || userIcon.src} /></Avatar>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile slide-out nav */}
                <nav className={`fixed z-[60] top-0 w-[85vw] max-w-sm h-screen bg-white transition-all duration-300 shadow-2xl overflow-y-auto flex flex-col ${isMobileMenu ? 'left-0' : '-left-full'}`}>
                    {/* Header */}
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

                    {/* Category list */}
                    <ul className='flex-1'>
                        {categories.map(cat => (
                            <li key={cat.slug}>
                                <Link
                                    href={`${WEBSITE_SHOP}?category=${cat.slug}`}
                                    onClick={() => setIsMobileMenu(false)}
                                    className='flex items-center gap-4 px-5 py-3.5 border-b border-gray-100 hover:bg-gray-50 transition-colors'
                                >
                                    <div className='w-12 h-12  overflow-hidden shrink-0 bg-gray-100'>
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
