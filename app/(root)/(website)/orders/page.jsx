'use client'
import UserPanelLayout from '@/components/Application/Website/UserPanelLayout'
import useFetch from '@/hooks/useFetch'
import { WEBSITE_ORDER_DETAILS } from '@/routes/WebsiteRoute'
import Link from 'next/link'
import React from 'react'
import { HiOutlineShoppingBag } from 'react-icons/hi2'
import { LuChevronRight } from 'react-icons/lu'

const STATUS_STYLE = {
    awaiting_payment: 'bg-gray-100 text-gray-600',
    pending: 'bg-blue-100 text-blue-700',
    processing: 'bg-amber-100 text-amber-700',
    shipped: 'bg-cyan-100 text-cyan-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    unverified: 'bg-orange-100 text-orange-700',
}

const Orders = () => {
    const { data: orderData, loading } = useFetch('/api/user-order')
    const orders = orderData?.data || []

    return (
        <UserPanelLayout>
            <h1 className='text-2xl font-bold text-gray-900 mb-6'>My Orders</h1>

            <div className='bg-white rounded-2xl border border-gray-100 overflow-hidden'>
                <div className='px-6 py-4 border-b border-gray-100'>
                    <p className='text-sm text-gray-500'>{orders.length} order{orders.length !== 1 ? 's' : ''} total</p>
                </div>

                {loading ? (
                    <div className='space-y-px'>
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className='animate-pulse flex items-center justify-between px-6 py-5'>
                                <div className='space-y-2'>
                                    <div className='h-3 bg-gray-100 w-40 rounded' />
                                    <div className='h-3 bg-gray-100 w-24 rounded' />
                                </div>
                                <div className='h-3 bg-gray-100 w-20 rounded' />
                            </div>
                        ))}
                    </div>
                ) : orders.length === 0 ? (
                    <div className='flex flex-col items-center justify-center py-20 text-center'>
                        <HiOutlineShoppingBag size={48} className='text-gray-200 mb-4' />
                        <p className='text-gray-400 font-medium'>No orders yet</p>
                        <p className='text-gray-300 text-sm mt-1'>Your orders will appear here once placed.</p>
                        <Link href='/shop' className='mt-6 inline-block bg-primary text-white px-8 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity'>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className='divide-y divide-gray-50'>
                        {orders.map((order) => (
                            <Link key={order._id} href={WEBSITE_ORDER_DETAILS(order.order_id)} className='flex items-center justify-between px-6 py-5 hover:bg-gray-50 transition-colors group'>
                                <div className='flex items-center gap-4'>
                                    <div className='w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0'>
                                        <HiOutlineShoppingBag size={18} className='text-primary' />
                                    </div>
                                    <div>
                                        <p className='text-sm font-semibold text-gray-800 font-mono'>{order.order_id}</p>
                                        <p className='text-xs text-gray-400 mt-0.5'>
                                            {order.products.length} item{order.products.length !== 1 ? 's' : ''}
                                            {order.createdAt && <> · {new Date(order.createdAt).toLocaleDateString()}</>}
                                        </p>
                                    </div>
                                </div>
                                <div className='flex items-center gap-3'>
                                    <span className={`text-[10px] font-semibold px-2 py-1 rounded-full capitalize ${STATUS_STYLE[order.status] || 'bg-gray-100 text-gray-600'}`}>
                                        {String(order.status || '').replace('_', ' ')}
                                    </span>
                                    <p className='text-sm font-bold text-gray-900'>{order.totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</p>
                                    <LuChevronRight size={16} className='text-gray-300 group-hover:text-primary transition-colors' />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </UserPanelLayout>
    )
}

export default Orders
