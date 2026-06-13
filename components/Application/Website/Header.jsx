'use client'
import { USER_DASHBOARD, WEBSITE_HOME, WEBSITE_LOGIN, WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import Link from 'next/link'
import React, { useState } from 'react'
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
import { useRouter } from 'next/navigation'

const categories = [
    { name: 'Sarees', slug: 'sarees' },
    { name: 'Anarkali Suits', slug: 'anarkali-suits' },
    { name: 'Kurta Sets', slug: 'kurta-sets' },
    { name: 'Lehengas', slug: 'lehengas' },
    { name: 'Bridal Sarees', slug: 'bridal-sarees' },
    { name: 'Designer Suits', slug: 'designer-suits' },
    { name: 'Festive Wear', slug: 'festive-wear' },
    { name: 'Party Wear', slug: 'party-wear' },
]

const Header = () => {
    const auth = useSelector(store => store.authStore.auth)
    const wishlistItems = useSelector(store => store.wishlistStore?.items || [])
    const [isMobileMenu, setIsMobileMenu] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [shopOpen, setShopOpen] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [desktopQuery, setDesktopQuery] = useState('')
    const router = useRouter()

    const handleDesktopSearch = (e) => {
        e.preventDefault()
        if (desktopQuery.trim()) {
            router.push(`${WEBSITE_SHOP}?q=${desktopQuery}`)
        }
    }

    return (
        <>
            <header className='sticky top-0 z-50 bg-white shadow-sm'>
                {/* Announcement bar */}
                <div className='bg-primary text-primary-foreground text-center py-1.5 text-xs font-medium tracking-wide hidden sm:block'>
                    Free Shipping On All Orders Above ₹999 &nbsp;•&nbsp; Up to 40% Off on Festive Collection &nbsp;•&nbsp; New Arrivals Every Week
                </div>

                <div className='border-b lg:px-32 px-4'>
                    <div className='flex justify-between items-center py-3 lg:gap-6'>
                        {/* Hamburger (mobile left) */}
                        <button type='button' className='lg:hidden' onClick={() => setIsMobileMenu(true)}>
                            <HiMiniBars3 size={22} className='text-gray-600' />
                        </button>

                        {/* Logo — centered on mobile, left on desktop */}
                        <Link href={WEBSITE_HOME} className='flex flex-col leading-none lg:mr-6 absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0'>
                            <span className='text-xl font-black tracking-tight text-gray-900'>Saree</span>
                            <span className='text-xl font-light tracking-[0.2em] text-primary uppercase' style={{ fontSize: '0.85rem' }}>Elegance</span>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className={`lg:relative lg:w-auto lg:h-auto lg:top-0 lg:left-0 lg:p-0 bg-white fixed z-50 top-0 w-72 h-screen transition-all shadow-xl lg:shadow-none ${isMobileMenu ? 'left-0' : '-left-full'}`}>
                            <div className='lg:hidden flex justify-between items-center bg-primary py-4 px-4'>
                                <span className='text-white font-bold text-lg'>Saree Elegance</span>
                                <button type='button' onClick={() => setIsMobileMenu(false)}>
                                    <IoMdClose size={22} className='text-white' />
                                </button>
                            </div>

                            <ul className='lg:flex items-center gap-8 px-4 lg:px-0'>
                                <li>
                                    <Link href={WEBSITE_HOME} onClick={() => setIsMobileMenu(false)} className='block py-3 lg:py-0 text-sm font-semibold text-gray-700 hover:text-primary transition-colors'>
                                        Home
                                    </Link>
                                </li>
                                <li className='relative group'>
                                    <button
                                        className='flex items-center gap-1 py-3 lg:py-0 text-sm font-semibold text-gray-700 hover:text-primary transition-colors w-full lg:w-auto'
                                        onClick={() => setShopOpen(!shopOpen)}
                                    >
                                        Shop <LuChevronDown size={14} className={`transition-transform ${shopOpen ? 'rotate-180' : ''} lg:group-hover:rotate-180`} />
                                    </button>
                                    <div className='lg:absolute lg:top-full lg:left-1/2 lg:-translate-x-1/2 lg:mt-1 lg:w-56 bg-white lg:shadow-xl lg:border lg:rounded-lg lg:opacity-0 lg:invisible lg:group-hover:opacity-100 lg:group-hover:visible transition-all duration-200 z-50'>
                                        <div className='py-2'>
                                            <Link href={WEBSITE_SHOP} onClick={() => setIsMobileMenu(false)} className='block px-4 py-2 text-sm text-gray-600 hover:text-primary hover:bg-primary/5 font-medium'>
                                                All Products
                                            </Link>
                                            <hr className='my-1' />
                                            {categories.map(cat => (
                                                <Link
                                                    key={cat.slug}
                                                    href={`${WEBSITE_SHOP}?category=${cat.slug}`}
                                                    onClick={() => setIsMobileMenu(false)}
                                                    className='block px-4 py-2 text-sm text-gray-600 hover:text-primary hover:bg-primary/5'
                                                >
                                                    {cat.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                    <div className={`lg:hidden pl-4 border-l-2 border-primary/20 ml-2 mt-1 overflow-hidden transition-all duration-200 ${shopOpen ? 'max-h-96' : 'max-h-0'}`}>
                                        {categories.map(cat => (
                                            <Link
                                                key={cat.slug}
                                                href={`${WEBSITE_SHOP}?category=${cat.slug}`}
                                                onClick={() => setIsMobileMenu(false)}
                                                className='block py-2 text-sm text-gray-600 hover:text-primary'
                                            >
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                </li>
                                <li>
                                    <Link href="/about-us" onClick={() => setIsMobileMenu(false)} className='block py-3 lg:py-0 text-sm font-semibold text-gray-700 hover:text-primary transition-colors'>
                                        About
                                    </Link>
                                </li>
                            </ul>
                        </nav>

                        {/* Desktop Wide Search Bar */}
                        <form onSubmit={handleDesktopSearch} className='hidden lg:flex flex-1 max-w-lg mx-4 relative'>
                            <input
                                type='text'
                                value={desktopQuery}
                                onChange={e => setDesktopQuery(e.target.value)}
                                placeholder='Search sarees, suits, lehengas...'
                                className='w-full border-2 border-gray-200 focus:border-primary rounded-full px-5 py-2 text-sm outline-none transition-colors bg-gray-50 focus:bg-white'
                            />
                            <button type='submit' className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors'>
                                <IoIosSearch size={20} />
                            </button>
                        </form>

                        {/* Icons */}
                        <div className='flex items-center gap-3 lg:gap-4'>
                            {/* Mobile search */}
                            <button type='button' className='lg:hidden' onClick={() => setShowSearch(!showSearch)}>
                                <IoIosSearch className='text-gray-600 hover:text-primary cursor-pointer' size={22} />
                            </button>

                            {/* Wishlist */}
                            <Link href='/wishlist' className='relative hidden sm:block'>
                                <FiHeart className='text-gray-600 hover:text-primary cursor-pointer transition-colors' size={21} />
                                {wishlistItems.length > 0 && (
                                    <span className='absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center'>
                                        {wishlistItems.length}
                                    </span>
                                )}
                            </Link>

                            <Cart />

                            {!auth ? (
                                <button type='button' onClick={() => setShowLoginModal(true)}>
                                    <VscAccount className='text-gray-600 hover:text-primary cursor-pointer' size={22} />
                                </button>
                            ) : (
                                <Link href={USER_DASHBOARD}>
                                    <Avatar><AvatarImage src={auth?.avatar?.url || userIcon.src} /></Avatar>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile overlay */}
                {isMobileMenu && (
                    <div className='fixed inset-0 bg-black/40 z-40 lg:hidden' onClick={() => setIsMobileMenu(false)} />
                )}

                <Search isShow={showSearch} />
            </header>

            <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
        </>
    )
}

export default Header
