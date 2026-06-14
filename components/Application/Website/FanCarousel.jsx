'use client'
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const items = [
    { img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=600&fit=crop&q=80', name: 'Mustard Tissue Bandhej Saree' },
    { img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=600&fit=crop&q=80', name: 'Emerald Silk Anarkali Suit' },
    { img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=600&fit=crop&q=80', name: 'Golden Lehenga Choli' },
    { img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop&q=80', name: 'Mauve Organza Gold Zariwork Saree' },
    { img: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=400&h=600&fit=crop&q=80', name: 'Pure Kanjivaram Silk Saree' },
    { img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop&q=80', name: 'Designer Evening Gown' },
    { img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=600&fit=crop&q=80', name: 'Festive Banarasi Weave Saree' },
]

// pos: offset from active (-3 to 3)
const getCardStyle = (pos) => {
    const abs = Math.abs(pos)
    const sign = Math.sign(pos)

    if (abs === 0) return {
        transform: 'rotate(0deg) translateY(0px)',
        transformOrigin: 'bottom center',
        zIndex: 20,
        opacity: 1,
        width: 200,
        height: 300,
    }
    if (abs === 1) return {
        transform: `rotate(${sign * 12}deg) translateY(10px)`,
        transformOrigin: 'bottom center',
        zIndex: 15,
        opacity: 0.95,
        width: 170,
        height: 260,
    }
    if (abs === 2) return {
        transform: `rotate(${sign * 26}deg) translateY(25px)`,
        transformOrigin: 'bottom center',
        zIndex: 10,
        opacity: 0.85,
        width: 145,
        height: 220,
    }
    if (abs === 3) return {
        transform: `rotate(${sign * 42}deg) translateY(45px)`,
        transformOrigin: 'bottom center',
        zIndex: 5,
        opacity: 0.7,
        width: 120,
        height: 185,
    }
    return { display: 'none' }
}

const FanCarousel = () => {
    const [active, setActive] = useState(3)

    const next = useCallback(() => setActive(a => (a + 1) % items.length), [])

    useEffect(() => {
        const t = setInterval(next, 4000)
        return () => clearInterval(t)
    }, [next])

    return (
        <section className='py-14 overflow-hidden'>
            <div className='text-center mb-2'>
                <p className='text-xs font-black tracking-[0.25em] text-primary uppercase mb-1'>Reels</p>
                <h2 className='text-2xl sm:text-3xl font-light text-gray-900'>
                    Shop the <span className='font-black italic' style={{ fontFamily: 'Georgia, serif' }}>Look</span>
                </h2>
            </div>

            {/* MOBILE: vertical fan from bottom (unchanged) */}
            <div className='relative flex items-end justify-center lg:hidden' style={{ height: 340 }}>
                {items.map((item, i) => {
                    let offset = i - active
                    if (offset > items.length / 2) offset -= items.length
                    if (offset < -items.length / 2) offset += items.length
                    if (Math.abs(offset) > 3) return null
                    const style = getCardStyle(offset)
                    const isActive = offset === 0
                    return (
                        <div key={i} onClick={() => !isActive && setActive(i)}
                            style={{ position: 'absolute', bottom: 0, ...style, transition: 'all 0.5s cubic-bezier(0.4,0,0.2,1)', cursor: isActive ? 'default' : 'pointer' }}>
                            <div className='relative overflow-hidden shadow-xl w-full h-full' style={{ borderRadius: 14 }}>
                                <img src={item.img} alt={item.name} className='w-full h-full object-cover' />
                                {isActive && (
                                    <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-3 px-3'>
                                        <p className='text-white/70 text-[10px] text-center mb-0.5 tracking-widest uppercase'>View</p>
                                        <p className='text-white text-xs font-semibold text-center leading-tight line-clamp-2'>{item.name}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* DESKTOP: horizontal diamond/coverflow — ±3 hidden so wrap is invisible */}
            <div className='hidden lg:block relative' style={{ height: 380, perspective: 1400 }}>
                {items.map((item, i) => {
                    let offset = i - active
                    if (offset > items.length / 2) offset -= items.length
                    if (offset < -items.length / 2) offset += items.length

                    const abs = Math.abs(offset)
                    const sign = Math.sign(offset) || 1
                    const isActive = offset === 0

                    // slot x positions (px from center)
                    const xSlots = { 0: 0, 1: 210, 2: 380, 3: 520 }
                    const configs = {
                        0: { w: 210, h: 340, rotY: 0,           z: 30, op: 1    },
                        1: { w: 175, h: 275, rotY: sign * 38,   z: 20, op: 0.93 },
                        2: { w: 142, h: 220, rotY: sign * 54,   z: 10, op: 0.78 },
                        3: { w: 115, h: 178, rotY: sign * 65,   z: 5,  op: 0    }, // hidden — wraps invisibly
                    }
                    const c = configs[abs]
                    const tx = sign * xSlots[abs]

                    return (
                        <div
                            key={i}
                            onClick={() => !isActive && setActive(i)}
                            style={{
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
                                cursor: isActive ? 'default' : 'pointer',
                                pointerEvents: abs > 2 ? 'none' : 'auto',
                            }}
                        >
                            <div className='relative overflow-hidden shadow-2xl w-full h-full' style={{ borderRadius: 16 }}>
                                <img src={item.img} alt={item.name} className='w-full h-full object-cover' />
                                {isActive && (
                                    <div className='absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-10 pb-4 px-4'>
                                        <p className='text-white/70 text-[10px] text-center mb-1 tracking-widest uppercase'>View</p>
                                        <p className='text-white text-xs font-semibold text-center leading-tight line-clamp-2'>{item.name}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Dots */}
            <div className='flex justify-center gap-2 mt-6'>
                {items.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setActive(i)}
                        className={`rounded-full transition-all duration-300 ${i === active ? 'w-5 h-2 bg-primary' : 'w-2 h-2 bg-gray-300'}`}
                    />
                ))}
            </div>
        </section>
    )
}

export default FanCarousel
