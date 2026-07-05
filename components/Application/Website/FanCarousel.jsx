'use client'
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { WEBSITE_PRODUCT_DETAILS } from '@/routes/WebsiteRoute'

const getCardStyle = (pos) => {
    const abs = Math.abs(pos)
    const sign = Math.sign(pos)
    if (abs === 0) return { transform: 'rotate(0deg) translateY(0px)', transformOrigin: 'bottom center', zIndex: 20, opacity: 1, width: 200, height: 300 }
    if (abs === 1) return { transform: `rotate(${sign * 12}deg) translateY(10px)`, transformOrigin: 'bottom center', zIndex: 15, opacity: 0.95, width: 170, height: 260 }
    if (abs === 2) return { transform: `rotate(${sign * 26}deg) translateY(25px)`, transformOrigin: 'bottom center', zIndex: 10, opacity: 0.85, width: 145, height: 220 }
    if (abs === 3) return { transform: `rotate(${sign * 42}deg) translateY(45px)`, transformOrigin: 'bottom center', zIndex: 5, opacity: 0.7, width: 120, height: 185 }
    return { display: 'none' }
}

const FanCarousel = () => {
    const [active, setActive] = useState(0)

    const { data: products } = useQuery({
        queryKey: ['fan-carousel-products'],
        queryFn: async () => {
            const { data } = await axios.get('/api/shop?limit=10&sort=default_sorting')
            return data?.data?.products || []
        }
    })

    const items = products || []

    const next = useCallback(() => {
        if (items.length > 0) setActive(a => (a + 1) % items.length)
    }, [items.length])

    useEffect(() => {
        const t = setInterval(next, 4000)
        return () => clearInterval(t)
    }, [next])

    if (!items.length) return null

    const activeItem = items[active]

    return (
        <section className='py-14 overflow-hidden'>
            <div className='text-center mb-2'>
                <p className='text-xs font-black tracking-[0.25em] text-primary uppercase mb-1'>Reels</p>
                <h2 className='text-2xl sm:text-3xl font-light text-gray-900'>
                    Shop the <span className='font-black italic' style={{ fontFamily: 'Georgia, serif' }}>Look</span>
                </h2>
            </div>

            {/* MOBILE: fan from bottom */}
            <div className='relative flex items-end justify-center lg:hidden' style={{ height: 340 }}>
                {items.map((item, i) => {
                    let offset = i - active
                    if (offset > items.length / 2) offset -= items.length
                    if (offset < -items.length / 2) offset += items.length
                    if (Math.abs(offset) > 3) return null
                    const style = getCardStyle(offset)
                    const isActive = offset === 0
                    const img = item.media?.[0]?.secure_url || item.media?.[0]?.thumbnail_url

                    const card = (
                        <div style={{ position: 'absolute', bottom: 0, ...style, transition: 'all 0.5s cubic-bezier(0.4,0,0.2,1)' }}>
                            <div className='relative overflow-hidden shadow-xl w-full h-full' style={{ borderRadius: 14 }}>
                                {img ? <img src={img} alt={item.name} className='w-full h-full object-cover object-top' /> : <div className='w-full h-full bg-gray-200' />}
                                {isActive && (
                                    <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-3 px-3'>
                                        <p className='text-white/70 text-[10px] text-center mb-0.5 tracking-widest uppercase'>Tap to Shop</p>
                                        <p className='text-white text-xs font-semibold text-center leading-tight line-clamp-2'>{item.name}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )

                    return isActive ? (
                        <Link key={i} href={WEBSITE_PRODUCT_DETAILS(item.slug)} style={{ position: 'absolute', bottom: 0, ...style, transition: 'all 0.5s cubic-bezier(0.4,0,0.2,1)' }}>
                            <div className='relative overflow-hidden shadow-xl w-full h-full' style={{ borderRadius: 14 }}>
                                {img ? <img src={img} alt={item.name} className='w-full h-full object-cover object-top' /> : <div className='w-full h-full bg-gray-200' />}
                                <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-3 px-3'>
                                    <p className='text-white/70 text-[10px] text-center mb-0.5 tracking-widest uppercase'>Tap to Shop</p>
                                    <p className='text-white text-xs font-semibold text-center leading-tight line-clamp-2'>{item.name}</p>
                                </div>
                            </div>
                        </Link>
                    ) : (
                        <div key={i} onClick={() => setActive(i)} style={{ position: 'absolute', bottom: 0, ...style, transition: 'all 0.5s cubic-bezier(0.4,0,0.2,1)', cursor: 'pointer' }}>
                            <div className='relative overflow-hidden shadow-xl w-full h-full' style={{ borderRadius: 14 }}>
                                {img ? <img src={img} alt={item.name} className='w-full h-full object-cover object-top' /> : <div className='w-full h-full bg-gray-200' />}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* DESKTOP: coverflow */}
            <div className='hidden lg:block relative' style={{ height: 380, perspective: 1400 }}>
                {items.map((item, i) => {
                    let offset = i - active
                    if (offset > items.length / 2) offset -= items.length
                    if (offset < -items.length / 2) offset += items.length

                    const abs = Math.abs(offset)
                    if (abs > 4) return null
                    const sign = Math.sign(offset) || 1
                    const isActive = offset === 0
                    const img = item.media?.[0]?.secure_url || item.media?.[0]?.thumbnail_url

                    const xSlots = { 0: 0, 1: 210, 2: 380, 3: 520, 4: 640 }
                    const configs = {
                        0: { w: 210, h: 340, rotY: 0,          z: 30, op: 1    },
                        1: { w: 175, h: 275, rotY: sign * 52,  z: 20, op: 0.93 },
                        2: { w: 142, h: 220, rotY: sign * 54,  z: 10, op: 0.78 },
                        3: { w: 115, h: 178, rotY: sign * 65,  z: 5,  op: 0.55 },
                        4: { w: 90,  h: 142, rotY: sign * 72,  z: 2,  op: 0    },
                    }
                    const c = configs[abs]
                    const tx = sign * xSlots[abs]

                    const commonStyle = {
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: c.w,
                        height: c.h,
                        marginLeft: -c.w / 2,
                        marginTop: -c.h / 2,
                        zIndex: c.z,
                        opacity: c.op,
                        transform: `translateX(${tx}px) rotateY(${c.rotY}deg)`,
                        transition: 'all 0.55s cubic-bezier(0.4,0,0.2,1)',
                        pointerEvents: abs > 3 ? 'none' : 'auto',
                    }

                    const inner = (
                        <div className='relative overflow-hidden shadow-2xl w-full h-full' style={{ borderRadius: 16 }}>
                            {img ? <img src={img} alt={item.name} className='w-full h-full object-cover object-top' /> : <div className='w-full h-full bg-gray-200' />}
                            {isActive && (
                                <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-10 pb-4 px-4'>
                                    <p className='text-white/70 text-[10px] text-center mb-1 tracking-widest uppercase'>Click to Shop</p>
                                    <p className='text-white text-xs font-semibold text-center leading-tight line-clamp-2'>{item.name}</p>
                                </div>
                            )}
                        </div>
                    )

                    return isActive ? (
                        <Link key={i} href={WEBSITE_PRODUCT_DETAILS(item.slug)} style={{ ...commonStyle, cursor: 'pointer' }}>
                            {inner}
                        </Link>
                    ) : (
                        <div key={i} onClick={() => setActive(i)} style={{ ...commonStyle, cursor: 'pointer' }}>
                            {inner}
                        </div>
                    )
                })}
            </div>

            {/* Dots */}
            <div className='flex justify-center gap-2 mt-6'>
                {items.map((_, i) => (
                    <button key={i} onClick={() => setActive(i)}
                        className={`rounded-full transition-all duration-300 ${i === active ? 'w-5 h-2 bg-primary' : 'w-2 h-2 bg-gray-300'}`}
                    />
                ))}
            </div>
        </section>
    )
}

export default FanCarousel
