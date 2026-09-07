'use client'
import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const STATIC_DESKTOP = [
    '/assets/company/banner-web-1.png',
    '/assets/company/banner-web-2.png',
    '/assets/company/banner-web-3.png',
]
const STATIC_MOBILE = [
    '/assets/company/banner-mob-1.png',
    '/assets/company/banner-mob-2.png',
    '/assets/company/banner-mob-3.png',
]

const BannerSlider = ({ slides, mobile, aspectClass }) => {
    const [active, setActive] = useState(0)
    const [transitioning, setTransitioning] = useState(false)
    const touchStartX = React.useRef(null)
    const ready = Array.isArray(slides) && slides.length > 0

    const goTo = useCallback((idx) => {
        if (transitioning) return
        setTransitioning(true)
        setTimeout(() => { setActive(idx); setTransitioning(false) }, 300)
    }, [transitioning])

    const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return
        const diff = touchStartX.current - e.changedTouches[0].clientX
        if (Math.abs(diff) < 40) return
        if (diff > 0) goTo((active + 1) % slides.length)
        else goTo((active - 1 + slides.length) % slides.length)
        touchStartX.current = null
    }

    useEffect(() => {
        if (!ready) return
        const t = setInterval(() => goTo((active + 1) % slides.length), 5000)
        return () => clearInterval(t)
    }, [active, goTo, slides, ready])

    return (
        <section
            className={`relative bg-white px-4 lg:px-8 pt-10 ${mobile ? 'block md:hidden' : 'hidden md:block'}`}
            onTouchStart={ready ? handleTouchStart : undefined}
            onTouchEnd={ready ? handleTouchEnd : undefined}
        >
            <div className={`relative overflow-hidden border border-black bg-gray-100 ${aspectClass}`}>
                {!ready ? null : slides.map((sl, i) => (
                    <img
                        key={i}
                        src={sl}
                        alt=''
                        // fixed placeholder box — any image is cropped to fit, never resizes the layout
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}
                        aria-hidden={i !== active}
                    />
                ))}
                <div className='absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10'>
                    {(ready ? slides : []).map((_, i) => (
                        <button
                            key={i}
                            onClick={() => goTo(i)}
                            className={`rounded-full transition-all duration-300 ${i === active ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`}
                            aria-label={`Slide ${i + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}

const HeroBannerVideo = () => {
    // null until /api/banner resolves — avoids flashing the previous/static images
    const [desktopSlides, setDesktopSlides] = useState(null)
    const [mobileSlides, setMobileSlides] = useState(null)

    useEffect(() => {
        axios.get('/api/banner').then(res => {
            if (!res.data.success) {
                setDesktopSlides(STATIC_DESKTOP)
                setMobileSlides(STATIC_MOBILE)
                return
            }
            const bySlot = {}
            res.data.data.forEach(b => { bySlot[b.slot] = b })

            const desktop = [1, 2, 3].map(slot => bySlot[slot]?.desktop?.secure_url || STATIC_DESKTOP[slot - 1])
            const mobile = [1, 2, 3].map(slot => bySlot[slot]?.mobile?.secure_url || STATIC_MOBILE[slot - 1])

            setDesktopSlides(desktop)
            setMobileSlides(mobile)
        }).catch(() => {
            setDesktopSlides(STATIC_DESKTOP)
            setMobileSlides(STATIC_MOBILE)
        })
    }, [])

    return (
        <>
            {/* fixed hero sizes — 16:5 on web, 4:5 on mobile */}
            <BannerSlider slides={mobileSlides} mobile={true} aspectClass="aspect-[4/5]" />
            <BannerSlider slides={desktopSlides} mobile={false} aspectClass="aspect-[16/5]" />
        </>
    )
}

export default HeroBannerVideo
