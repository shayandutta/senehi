'use client'
import UserPanelLayout from '@/components/Application/Website/UserPanelLayout'
import useFetch from '@/hooks/useFetch'
import { WEBSITE_ORDER_DETAILS, USER_ORDERS, USER_PROFILE } from '@/routes/WebsiteRoute'
import Link from 'next/link'
import React from 'react'
import { HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser } from 'react-icons/hi2'
import { IoCartOutline } from 'react-icons/io5'
import { useSelector } from 'react-redux'
import { LuChevronRight } from 'react-icons/lu'

const MyAccount = () => {
    const { data: dashboardData } = useFetch('/api/dashboard/user')
    const cartStore = useSelector(store => store.cartStore)
    const wishlistItems = useSelector(store => store.wishlistStore?.items || [])
    const auth = useSelector(store => store.authStore.auth)
    const orders = dashboardData?.data?.recentOrders || []

    return (
        <UserPanelLayout>
            {/* Welcome */}
            <div className='mb-6'>
                <h1 className='text-2xl font-bold text-gray-900'>Welcome back, {auth?.name?.split(' ')[0]} 👋</h1>
                <p className='text-gray-500 text-sm mt-1'>Here's what's going on with your account.</p>
            </div>

            {/* Stats */}
            <div className='grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8'>
                {[
                    { label: 'Total Orders', value: dashboardData?.data?.totalOrder || 0, icon: HiOutlineShoppingBag, href: USER_ORDERS, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Items in Cart', value: cartStore?.count || 0, icon: IoCartOutline, href: '/cart', color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Wishlist', value: wishlistItems.length, icon: HiOutlineHeart, href: '/wishlist', color: 'text-rose-500', bg: 'bg-rose-50' },
                ].map(stat => {
                    const Icon = stat.icon
                    return (
                        <Link key={stat.label} href={stat.href} className='bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow'>
                            <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                                <Icon size={22} className={stat.color} />
                            </div>
                            <div>
                                <p className='text-2xl font-bold text-gray-900'>{stat.value}</p>
                                <p className='text-xs text-gray-500'>{stat.label}</p>
                            </div>
                        </Link>
                    )
                })}
            </div>

            {/* Quick links */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8'>
                {[
                    { label: 'Edit Profile', desc: 'Update your name, photo & address', href: USER_PROFILE, icon: HiOutlineUser },
                    { label: 'View Orders', desc: 'Track and manage your orders', href: USER_ORDERS, icon: HiOutlineShoppingBag },
                ].map(link => {
                    const Icon = link.icon
                    return (
                        <Link key={link.label} href={link.href} className='bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow group'>
                            <div className='w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0'>
                                <Icon size={18} className='text-primary' />
                            </div>
                            <div className='flex-1'>
                                <p className='font-semibold text-sm text-gray-900'>{link.label}</p>
                                <p className='text-xs text-gray-500'>{link.desc}</p>
                            </div>
                            <LuChevronRight size={16} className='text-gray-300 group-hover:text-primary transition-colors' />
                        </Link>
                    )
                })}
            </div>

            {/* Recent orders */}
            <div className='bg-white rounded-2xl border border-gray-100'>
                <div className='flex items-center justify-between px-6 py-4 border-b border-gray-100'>
                    <h2 className='font-bold text-gray-900'>Recent Orders</h2>
                    <Link href={USER_ORDERS} className='text-xs text-primary font-semibold hover:underline'>View all</Link>
                </div>
                {orders.length === 0 ? (
                    <div className='px-6 py-12 text-center text-gray-400 text-sm'>No orders yet.</div>
                ) : (
                    <div className='divide-y divide-gray-50'>
                        {orders.map((order, i) => (
                            <Link key={order._id} href={WEBSITE_ORDER_DETAILS(order.order_id)} className='flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors'>
                                <div>
                                    <p className='text-sm font-medium text-gray-800'>{order.order_id}</p>
                                    <p className='text-xs text-gray-400'>{order.products.length} item{order.products.length !== 1 ? 's' : ''}</p>
                                </div>
                                <div className='text-right'>
                                    <p className='text-sm font-bold text-gray-900'>{order.totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</p>
                                    <LuChevronRight size={14} className='text-gray-300 ml-auto mt-0.5' />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </UserPanelLayout>
    )
}

export default MyAccount
