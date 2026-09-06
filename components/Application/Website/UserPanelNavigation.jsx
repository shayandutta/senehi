'use client'
import { showToast } from '@/lib/showToast'
import { USER_DASHBOARD, USER_ORDERS, USER_PROFILE, WEBSITE_LOGIN } from '@/routes/WebsiteRoute'
import { logout } from '@/store/reducer/authReducer'
import { clearWishlist } from '@/store/reducer/wishlistReducer'
import axios from 'axios'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import userIcon from '@/public/assets/images/user.png'
import { HiOutlineShoppingBag, HiOutlineUser, HiOutlineHeart, HiOutlineHome } from 'react-icons/hi2'
import { RiLogoutBoxLine } from 'react-icons/ri'

const NAV = [
    { label: 'Dashboard', href: USER_DASHBOARD, icon: HiOutlineHome, exact: true },
    { label: 'My Profile', href: USER_PROFILE, icon: HiOutlineUser },
    { label: 'My Orders', href: USER_ORDERS, icon: HiOutlineShoppingBag },
    { label: 'Wishlist', href: '/wishlist', icon: HiOutlineHeart },
]

const UserPanelNavigation = () => {
    const pathname = usePathname()
    const dispatch = useDispatch()
    const router = useRouter()
    const auth = useSelector(store => store.authStore.auth)

    const handleLogout = async () => {
        try {
            await axios.post('/api/auth/logout')
        } catch {}
        dispatch(logout())
        dispatch(clearWishlist())
        showToast('success', 'Logged out successfully.')
        router.push(WEBSITE_LOGIN)
    }

    const isActive = (item) => item.exact ? pathname === item.href : pathname.startsWith(item.href)

    return (
        <div className='bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden'>
            {/* User card */}
            <div className='bg-gradient-to-br from-[oklch(0.25_0.08_25)] to-[oklch(0.35_0.10_25)] p-6 text-white'>
                <div className='flex flex-col items-center text-center'>
                    <Avatar className='w-16 h-16 border-2 border-white/30 mb-3'>
                        <AvatarImage src={auth?.avatar?.url || userIcon.src} />
                    </Avatar>
                    <p className='font-bold text-sm'>{auth?.name || 'User'}</p>
                    <p className='text-white/60 text-xs mt-0.5'>Member Account</p>
                </div>
            </div>

            {/* Nav links */}
            <nav className='p-3'>
                {NAV.map(item => {
                    const Icon = item.icon
                    const active = isActive(item)
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors mb-1 ${
                                active ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            <Icon size={18} className={active ? 'text-primary' : 'text-gray-400'} />
                            {item.label}
                        </Link>
                    )
                })}

                <div className='h-px bg-gray-100 my-2' />

                <button
                    type='button'
                    onClick={handleLogout}
                    className='flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors w-full'
                >
                    <RiLogoutBoxLine size={18} />
                    Logout
                </button>
            </nav>
        </div>
    )
}

export default UserPanelNavigation
