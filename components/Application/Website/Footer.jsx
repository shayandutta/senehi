'use client'
import React from 'react'
import Link from 'next/link'
import { IoLocationOutline } from 'react-icons/io5'
import { MdOutlinePhone, MdOutlineMail } from 'react-icons/md'
import { AiOutlineYoutube } from 'react-icons/ai'
import { FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { TiSocialFacebookCircular } from 'react-icons/ti'
import { FiTwitter } from 'react-icons/fi'
import { USER_DASHBOARD, WEBSITE_HOME, WEBSITE_LOGIN, WEBSITE_REGISTER, WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const categories = [
    { name: 'Sarees', slug: 'sarees' },
    { name: 'Anarkali Suits', slug: 'anarkali-suits' },
    { name: 'Kurta Sets', slug: 'kurta-sets' },
    { name: 'Lehengas', slug: 'lehengas' },
    { name: 'Bridal Sarees', slug: 'bridal-sarees' },
    { name: 'Designer Suits', slug: 'designer-suits' },
    { name: 'Festive Wear', slug: 'festive-wear' },
    { name: 'Party Wear', slug: 'party-wear' },
]

const Footer = () => {
    return (
        <footer className='bg-[#1a0a0e] text-gray-300'>
            <div className='grid lg:grid-cols-5 md:grid-cols-2 grid-cols-1 gap-10 py-14 lg:px-32 px-6'>
                {/* Brand */}
                <div className='lg:col-span-1 md:col-span-2'>
                    <div className='flex flex-col leading-none mb-4'>
                        <span className='text-2xl font-bold text-white'>Saree</span>
                        <span className='text-lg font-light tracking-[0.25em] text-primary uppercase'>Elegance</span>
                    </div>
                    <p className='text-sm text-gray-400 leading-relaxed mb-6'>
                        We only carry designs we believe in — ethically made, authentically crafted. From our looms to your wardrobe, every saree tells a story.
                    </p>
                    <div className='flex gap-4'>
                        <Link href=""><AiOutlineYoutube className='text-gray-400 hover:text-primary transition-colors' size={20} /></Link>
                        <Link href=""><FaInstagram className='text-gray-400 hover:text-primary transition-colors' size={20} /></Link>
                        <Link href=""><FaWhatsapp className='text-gray-400 hover:text-primary transition-colors' size={20} /></Link>
                        <Link href=""><TiSocialFacebookCircular className='text-gray-400 hover:text-primary transition-colors' size={22} /></Link>
                        <Link href=""><FiTwitter className='text-gray-400 hover:text-primary transition-colors' size={20} /></Link>
                    </div>
                </div>

                {/* Our Company */}
                <div>
                    <h4 className='text-white font-semibold uppercase tracking-widest text-xs mb-5'>Our Company</h4>
                    <ul className='space-y-3'>
                        <li><Link href="/about-us" className='text-sm text-gray-400 hover:text-white transition-colors'>About Us</Link></li>
                        <li><Link href="/privacy-policy" className='text-sm text-gray-400 hover:text-white transition-colors'>Privacy Policy</Link></li>
                        <li><Link href="/terms-and-conditions" className='text-sm text-gray-400 hover:text-white transition-colors'>Terms &amp; Conditions</Link></li>
                    </ul>
                </div>

                {/* Quick Links */}
                <div>
                    <h4 className='text-white font-semibold uppercase tracking-widest text-xs mb-5'>Quick Links</h4>
                    <ul className='space-y-3'>
                        <li><Link href={WEBSITE_HOME} className='text-sm text-gray-400 hover:text-white transition-colors'>Home</Link></li>
                        <li><Link href={WEBSITE_SHOP} className='text-sm text-gray-400 hover:text-white transition-colors'>Shop</Link></li>
                        <li><Link href={WEBSITE_REGISTER} className='text-sm text-gray-400 hover:text-white transition-colors'>Register</Link></li>
                        <li><Link href={WEBSITE_LOGIN} className='text-sm text-gray-400 hover:text-white transition-colors'>Login</Link></li>
                        <li><Link href={USER_DASHBOARD} className='text-sm text-gray-400 hover:text-white transition-colors'>My Account</Link></li>
                    </ul>
                </div>

                {/* Shop Categories */}
                <div>
                    <h4 className='text-white font-semibold uppercase tracking-widest text-xs mb-5'>Shop Categories</h4>
                    <ul className='space-y-3'>
                        {categories.slice(0, 6).map(cat => (
                            <li key={cat.slug}>
                                <Link href={`${WEBSITE_SHOP}?category=${cat.slug}`} className='text-sm text-gray-400 hover:text-white transition-colors'>
                                    {cat.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Newsletter */}
                <div>
                    <h4 className='text-white font-semibold uppercase tracking-widest text-xs mb-5'>Sign Up to Newsletter</h4>
                    <p className='text-sm text-gray-400 mb-4'>Subscribe for style updates and exclusive discounts.</p>
                    <form onSubmit={e => e.preventDefault()} className='flex flex-col gap-2'>
                        <input
                            type='email'
                            placeholder='Your email address'
                            className='bg-white/10 border border-white/20 text-white placeholder:text-gray-500 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary'
                        />
                        <button type='submit' className='bg-primary text-white text-sm py-2 rounded font-medium hover:bg-primary/90 transition-colors'>
                            Subscribe
                        </button>
                    </form>

                    <ul className='mt-6 space-y-2'>
                        <li className='flex gap-2 text-gray-400 text-sm'>
                            <IoLocationOutline size={16} className='mt-0.5 shrink-0' />
                            <span>Saree Elegance, Kashi Silk Market, Varanasi, UP 221001</span>
                        </li>
                        <li className='flex gap-2 text-gray-400 text-sm'>
                            <MdOutlinePhone size={16} className='mt-0.5 shrink-0' />
                            <Link href="tel:+91-9876543210" className='hover:text-white transition-colors'>+91-9876543210</Link>
                        </li>
                        <li className='flex gap-2 text-gray-400 text-sm'>
                            <MdOutlineMail size={16} className='mt-0.5 shrink-0' />
                            <Link href="mailto:hello@sareeelegance.com" className='hover:text-white transition-colors'>hello@sareeelegance.com</Link>
                        </li>
                    </ul>
                </div>
            </div>

            <div className='border-t border-white/10 py-5 text-center text-xs text-gray-500'>
                © 2025 Saree Elegance. All Rights Reserved. Crafted with love for Indian heritage.
            </div>
        </footer>
    )
}

export default Footer
