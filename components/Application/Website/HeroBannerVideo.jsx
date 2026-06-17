'use client'
import React, { useState, useEffect, useCallback } from 'react'

const desktopSlides = [
    { img: '/assets/company/banner-web-1.png' },
    { img: '/assets/company/banner-web-2.png' },
    { img: '/assets/company/banner-web-3.png' },
]

const mobileSlides = [
    { img: '/assets/company/banner-mob-1.png' },
    { img: '/assets/company/banner-mob-2.png' },
    { img: '/assets/company/banner-mob-3.png' },
]

const BannerSlider = ({ slides, mobile }) => {
    const [active, setActive] = useState(0)
    const [transitioning, setTransitioning] = useState(false)
    const touchStartX = React.useRef(null)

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
        const t = setInterval(() => goTo((active + 1) % slides.length), 5000)
        return () => clearInterval(t)
    }, [active, goTo])

    return (
        <section
            className={`relative bg-white px-4 lg:px-8 pt-4 ${mobile ? 'block md:hidden' : 'hidden md:block'}`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div className='relative overflow-hidden rounded-2xl'>
                {slides.map((sl, i) => (
                    <img
                        key={i}
                        src={sl.img}
                        alt=''
                        className={`w-full h-auto block transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
                        aria-hidden={i !== active}
                    />
                ))}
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
            </div>
        </section>
    )
}

const HeroBannerVideo = () => {
    return (
        <>
            <BannerSlider slides={mobileSlides} mobile={true} />
            <BannerSlider slides={desktopSlides} mobile={false} />
        </>
    )
}

export default HeroBannerVideo
