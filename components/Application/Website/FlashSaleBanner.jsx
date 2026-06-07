'use client'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const TARGET = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)

const pad = (n) => String(n).padStart(2, '0')

const FlashSaleBanner = () => {
    const [time, setTime] = useState({ h: 0, m: 0, s: 0, d: 0 })

    useEffect(() => {
        const tick = () => {
            const diff = TARGET - Date.now()
            if (diff <= 0) return
            setTime({
                d: Math.floor(diff / 86400000),
                h: Math.floor((diff % 86400000) / 3600000),
                m: Math.floor((diff % 3600000) / 60000),
                s: Math.floor((diff % 60000) / 1000),
            })
        }
        tick()
        const id = setInterval(tick, 1000)
        return () => clearInterval(id)
    }, [])

    return (
        <section className='relative overflow-hidden bg-[#1a0a0e]'>
            <img
                src='https://picsum.photos/seed/flash-sale/1400/300.jpg'
                alt='Flash sale'
                className='absolute inset-0 w-full h-full object-cover opacity-30'
            />
            <div className='relative z-10 lg:px-32 px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4'>
                <div className='text-white'>
                    <p className='text-xs tracking-widest uppercase text-amber-400 font-semibold mb-1'>Limited Time</p>
                    <h3 className='text-2xl sm:text-3xl font-bold'>Flash Sale now on!</h3>
                    <p className='text-sm opacity-70'>Stunning Savings On All Your Favorites</p>
                </div>
                <div className='flex gap-3'>
                    {[
                        { val: time.d, label: 'DAYS' },
                        { val: time.h, label: 'HOURS' },
                        { val: time.m, label: 'MINS' },
                        { val: time.s, label: 'SECS' },
                    ].map(({ val, label }) => (
                        <div key={label} className='bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 text-center min-w-[60px]'>
                            <p className='text-2xl font-bold text-white'>{pad(val)}</p>
                            <p className='text-[10px] text-white/60 tracking-widest'>{label}</p>
                        </div>
                    ))}
                </div>
                <div className='flex items-center gap-4'>
                    <p className='text-white/60 text-sm hidden lg:block'>Top Sale <span className='text-white font-semibold'>40% OFF</span></p>
                    <Link
                        href={WEBSITE_SHOP}
                        className='bg-primary text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors whitespace-nowrap'
                    >
                        Shop Sale
                    </Link>
                </div>
            </div>
        </section>
    )
}

export default FlashSaleBanner
