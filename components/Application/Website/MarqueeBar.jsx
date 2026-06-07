'use client'
import React from 'react'
import { GiDiamondRing } from 'react-icons/gi'

const items = [
    'Free Shipping On All Orders Above ₹999',
    'Up To 40% Off On Festive Collection',
    'New Arrivals Every Week',
    'Handwoven & Authentic Sarees From Master Weavers',
    'Diwali Special Collection Now Live',
    'Easy 30-Day Returns & Exchange',
]

const MarqueeBar = () => {
    return (
        <div className='bg-primary text-primary-foreground py-2 overflow-hidden'>
            <div className='flex animate-marquee whitespace-nowrap'>
                {[...items, ...items].map((item, i) => (
                    <span key={i} className='flex items-center gap-2 mx-8 text-sm font-medium tracking-wide'>
                        <GiDiamondRing size={14} className='opacity-70' />
                        {item}
                    </span>
                ))}
            </div>
        </div>
    )
}

export default MarqueeBar
