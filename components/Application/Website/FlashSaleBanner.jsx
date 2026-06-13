'use client'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { MdLocalOffer } from 'react-icons/md'
import { HiLightningBolt } from 'react-icons/hi'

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
        <section className='relative overflow-hidden bg-gradient-to-br from-[#1a0a0e] via-[#3d0e1a] to-[#1a0a0e]'>
            {/* Background pattern */}
            <div className='absolute inset-0 opacity-10' style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, #ff6b6b 0%, transparent 50%), radial-gradient(circle at 75% 75%, #ffd700 0%, transparent 50%)' }} />
            <img
                src='https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1400&q=60'
                alt='Flash sale'
                className='absolute inset-0 w-full h-full object-cover opacity-15'
            />

            {/* Flash sale badge at top */}
            <div className='relative z-10 flex justify-center pt-6'>
                <div className='flex items-center gap-2 bg-amber-400 text-black font-black text-sm px-6 py-2 rounded-full shadow-lg animate-pulse'>
                    <HiLightningBolt size={18} />
                    <span className='tracking-widest uppercase text-xs'>⚡ Flash Sale — Up to 60% Off ⚡</span>
                    <HiLightningBolt size={18} />
                </div>
            </div>

            <div className='relative z-10 lg:px-32 px-4 py-8 pb-10'>
                <div className='flex flex-col lg:flex-row items-center justify-between gap-8'>
                    {/* Left: Offer text */}
                    <div className='text-center lg:text-left'>
                        <div className='flex items-center gap-2 justify-center lg:justify-start mb-3'>
                            <MdLocalOffer size={20} className='text-amber-400' />
                            <p className='text-xs tracking-[0.25em] uppercase text-amber-400 font-bold'>Limited Time Offer</p>
                        </div>
                        <h3 className='text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-none mb-2'>
                            FLASH
                            <span className='text-amber-400'> SALE</span>
                        </h3>
                        <p className='text-white/60 text-sm sm:text-base mb-4'>Stunning savings on our finest sarees &amp; ethnic wear collection</p>
                        <div className='flex items-center gap-3 justify-center lg:justify-start'>
                            <span className='text-5xl font-black text-white'>40%</span>
                            <div>
                                <p className='text-white font-bold text-lg'>OFF</p>
                                <p className='text-white/50 text-xs'>on select styles</p>
                            </div>
                        </div>
                    </div>

                    {/* Center: Countdown */}
                    <div className='text-center'>
                        <p className='text-white/60 text-xs tracking-widest uppercase mb-4 font-semibold'>Sale Ends In</p>
                        <div className='flex gap-3'>
                            {[
                                { val: time.d, label: 'DAYS' },
                                { val: time.h, label: 'HRS' },
                                { val: time.m, label: 'MIN' },
                                { val: time.s, label: 'SEC' },
                            ].map(({ val, label }, i) => (
                                <React.Fragment key={label}>
                                    <div className='bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-center min-w-[72px]'>
                                        <p className='text-4xl font-black text-white tabular-nums'>{pad(val)}</p>
                                        <p className='text-[10px] text-white/50 tracking-widest mt-1'>{label}</p>
                                    </div>
                                    {i < 3 && <span className='text-white/40 text-3xl font-bold self-center'>:</span>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Right: CTA */}
                    <div className='text-center lg:text-right space-y-3'>
                        <p className='text-white/50 text-sm'>Don&apos;t miss out on these exclusive deals!</p>
                        <Link
                            href={WEBSITE_SHOP}
                            className='block bg-amber-400 text-black px-10 py-4 rounded-full text-base font-black hover:bg-amber-300 transition-all duration-200 hover:scale-105 shadow-lg shadow-amber-400/30 whitespace-nowrap'
                        >
                            🛍 Shop the Sale
                        </Link>
                        <p className='text-white/40 text-xs'>*While stocks last</p>
                    </div>
                </div>
            </div>

            {/* Bottom ticker */}
            <div className='relative z-10 bg-amber-400/20 border-t border-amber-400/30 py-2 text-center'>
                <p className='text-amber-300 text-xs font-semibold tracking-widest'>
                    🔥 USE CODE: <span className='text-white font-black'>FLASH60</span> FOR EXTRA 20% OFF &nbsp;•&nbsp; FREE SHIPPING ON ALL SALE ORDERS 🔥
                </p>
            </div>
        </section>
    )
}

export default FlashSaleBanner
