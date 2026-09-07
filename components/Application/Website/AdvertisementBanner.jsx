'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import CTABanner from './CTABanner'

// Homepage advertisement slot (below "Steal the Deal").
// Image is uploaded by the superadmin from Banners → Advertisement.
// Shows the built-in CTA block until an image is set.
const AdvertisementBanner = () => {
    const [ad, setAd] = useState(undefined) // undefined = loading, null = none

    useEffect(() => {
        axios.get('/api/ad-banner')
            .then(res => {
                const d = res.data?.success ? res.data.data : null
                setAd(d && (d.desktop?.secure_url || d.mobile?.secure_url) ? d : null)
            })
            .catch(() => setAd(null))
    }, [])

    if (ad === undefined) return null
    if (ad === null) return <CTABanner />

    const desktop = ad.desktop?.secure_url
    const mobile = ad.mobile?.secure_url
    const href = ad.href || '/shop'

    return (
        <section className='px-6 lg:px-16 py-8'>
            <Link href={href} className='block w-full overflow-hidden'>
                {/* mobile: fixed 4/3 box · desktop: fixed 100/27 wide box — any image is cover-fit, box never grows */}
                <div className='relative w-full aspect-[4/3] sm:aspect-[100/27] bg-[#f5ede0] border border-black'>
                    <img
                        src={mobile || desktop}
                        alt='Advertisement'
                        className='sm:hidden absolute inset-0 w-full h-full object-cover'
                    />
                    <img
                        src={desktop || mobile}
                        alt='Advertisement'
                        className='hidden sm:block absolute inset-0 w-full h-full object-cover'
                    />
                </div>
            </Link>
        </section>
    )
}

export default AdvertisementBanner
