'use client'
import React, { useState, useEffect, useCallback } from 'react'

const slides = [
    { img: '/assets/company/banner1.jpg' },
    { img: '/assets/company/banner2.jpg' },
    { img: '/assets/company/banner3.jpg' },
]

const HeroBannerVideo = () => {
    const [active, setActive] = useState(0)
    const [transitioning, setTransitioning] = useState(false)
    const touchStartX = React.useRef(null)

    const goTo = useCallback((idx) => {
        if (transitioning) return
        setTransitioning(true)
        setTimeout(() => {
            setActive(idx)
            setTransitioning(false)
        }, 300)
    }, [transitioning])

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX
    }

    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return
        const diff = touchStartX.current - e.changedTouches[0].clientX
        if (Math.abs(diff) < 40) return
        if (diff > 0) goTo((active + 1) % slides.length)
        else goTo((active - 1 + slides.length) % slides.length)
        touchStartX.current = null
    }

    useEffect(() => {
        const t = setInterval(() => {
            goTo((active + 1) % slides.length)
        }, 5000)
        return () => clearInterval(t)
    }, [active, goTo])

    return (
        <section
            className='relative w-full h-[60vh] min-h-[400px] overflow-hidden bg-white'
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {slides.map((sl, i) => (
                <img
                    key={i}
                    src={sl.img}
                    alt=''
                    className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden={i !== active}
                />
            ))}


            {/* Dot indicators */}
            <div className='absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10'>
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goTo(i)}
                        className={`rounded-full transition-all duration-300 ${i === active ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`}
                        aria-label={`Slide ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    )
}

export default HeroBannerVideo
