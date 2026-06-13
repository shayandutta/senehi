'use client'
import React from 'react'
import Link from 'next/link'
import { IoLocationOutline, IoTimeOutline } from 'react-icons/io5'
import { MdOutlinePhone, MdOutlineMail, MdOutlineStorefront } from 'react-icons/md'
import { AiOutlineYoutube } from 'react-icons/ai'
import { FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { TiSocialFacebookCircular } from 'react-icons/ti'
import { FiTwitter } from 'react-icons/fi'
import { GiReturnArrow } from 'react-icons/gi'
import { FaShippingFast, FaHeadset } from 'react-icons/fa'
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

const WHATSAPP_NUMBER = '917970140889'
const WHATSAPP_MESSAGE = 'Hello! I need help with my order.'

const Footer = () => {
    return (
        <footer className='bg-[#1a0a0e] text-gray-300'>

            {/* Trust strip */}
            <div className='border-b border-white/10 bg-black/20'>
                <div className='lg:px-32 px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6'>
                    {[
                        { icon: <FaShippingFast size={20} />, title: 'Free Shipping', desc: 'On orders over ₹999' },
                        { icon: <GiReturnArrow size={20} />, title: '7-Day Exchange', desc: 'Damaged or wrong items only' },
                        { icon: <FaHeadset size={20} />, title: '24/7 Support', desc: 'Always here to help' },
                        { icon: <MdOutlineStorefront size={20} />, title: 'Visit Our Store', desc: 'Varanasi, UP 221001' },
                    ].map(({ icon, title, desc }) => (
                        <div key={title} className='flex items-center gap-3'>
                            <div className='text-primary shrink-0'>{icon}</div>
                            <div>
                                <p className='text-white text-sm font-semibold'>{title}</p>
                                <p className='text-gray-400 text-xs'>{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main footer */}
            <div className='grid lg:grid-cols-5 md:grid-cols-2 grid-cols-1 gap-10 py-14 lg:px-32 px-6'>
                {/* Brand */}
                <div className='lg:col-span-1 md:col-span-2'>
                    <div className='flex flex-col leading-none mb-4'>
                        <span className='text-2xl font-black text-white'>Saree</span>
                        <span className='text-lg font-light tracking-[0.25em] text-primary uppercase'>Elegance</span>
                    </div>
                    <p className='text-sm text-gray-400 leading-relaxed mb-6'>
                        We only carry designs we believe in — ethically made, authentically crafted. From our looms to your wardrobe, every saree tells a story.
                    </p>
                    <div className='flex gap-4 mb-6'>
                        <Link href="https://youtube.com" target='_blank'><AiOutlineYoutube className='text-gray-400 hover:text-primary transition-colors' size={22} /></Link>
                        <Link href="https://www.instagram.com/wearzofashion?igsh=bW41YzJ6Nm1ob3g0" target='_blank'><FaInstagram className='text-gray-400 hover:text-pink-400 transition-colors' size={20} /></Link>
                        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`} target='_blank' rel='noopener noreferrer'>
                            <FaWhatsapp className='text-gray-400 hover:text-green-400 transition-colors' size={20} />
                        </a>
                        <Link href="https://facebook.com" target='_blank'><TiSocialFacebookCircular className='text-gray-400 hover:text-blue-400 transition-colors' size={22} /></Link>
                        <Link href="https://twitter.com" target='_blank'><FiTwitter className='text-gray-400 hover:text-sky-400 transition-colors' size={20} /></Link>
                    </div>
                    {/* WhatsApp CTA */}
                    <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-2 bg-green-500/20 border border-green-500/40 text-green-400 text-xs font-semibold px-4 py-2 rounded-full hover:bg-green-500/30 transition-colors'
                    >
                        <FaWhatsapp size={14} />
                        Chat with Us
                    </a>
                </div>

                {/* Our Company */}
                <div>
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Our Company</h4>
                    <ul className='space-y-3'>
                        <li><Link href="/about-us" className='text-sm text-gray-400 hover:text-white transition-colors'>About Us</Link></li>
                        <li><Link href="/privacy-policy" className='text-sm text-gray-400 hover:text-white transition-colors'>Privacy Policy</Link></li>
                        <li><Link href="/terms-and-conditions" className='text-sm text-gray-400 hover:text-white transition-colors'>Terms &amp; Conditions</Link></li>
                        <li><Link href="/terms-and-conditions" className='text-sm text-gray-400 hover:text-white transition-colors'>Exchange Policy</Link></li>
                    </ul>
                </div>

                {/* Quick Links */}
                <div>
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Quick Links</h4>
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
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Categories</h4>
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

                {/* Contact + Store Info */}
                <div>
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Contact Us</h4>
                    <ul className='space-y-3 mb-6'>
                        <li className='flex gap-2 text-gray-400 text-sm'>
                            <IoLocationOutline size={16} className='mt-0.5 shrink-0 text-primary' />
                            <span>Kashi Silk Market, Shop No. 42, Vishwanath Gali, Varanasi, UP 221001</span>
                        </li>
                        <li className='flex gap-2 text-gray-400 text-sm'>
                            <MdOutlinePhone size={16} className='mt-0.5 shrink-0 text-primary' />
                            <Link href="tel:+91-9876543210" className='hover:text-white transition-colors'>+91-9876543210</Link>
                        </li>
                        <li className='flex gap-2 text-gray-400 text-sm'>
                            <MdOutlineMail size={16} className='mt-0.5 shrink-0 text-primary' />
                            <Link href="mailto:hello@sareeelegance.com" className='hover:text-white transition-colors'>hello@sareeelegance.com</Link>
                        </li>
                    </ul>

                    {/* Store hours */}
                    <div className='bg-white/5 rounded-lg p-4 border border-white/10'>
                        <div className='flex items-center gap-2 mb-3'>
                            <IoTimeOutline size={16} className='text-primary' />
                            <h5 className='text-white text-xs font-bold uppercase tracking-wider'>Store Hours</h5>
                        </div>
                        <ul className='space-y-1.5 text-xs'>
                            <li className='flex justify-between'>
                                <span className='text-gray-400'>Mon – Sat</span>
                                <span className='text-white font-semibold'>10:00 AM – 8:00 PM</span>
                            </li>
                            <li className='flex justify-between'>
                                <span className='text-gray-400'>Sunday</span>
                                <span className='text-white font-semibold'>11:00 AM – 6:00 PM</span>
                            </li>
                            <li className='flex justify-between'>
                                <span className='text-gray-400'>Public Holidays</span>
                                <span className='text-amber-400 font-semibold'>Closed</span>
                            </li>
                        </ul>
                        <div className='mt-3 pt-3 border-t border-white/10'>
                            <div className='flex items-center gap-1.5'>
                                <span className='w-2 h-2 bg-green-400 rounded-full animate-pulse' />
                                <span className='text-green-400 text-xs font-semibold'>Open Now</span>
                            </div>
                        </div>
                    </div>

                    {/* Newsletter */}
                    <div className='mt-5'>
                        <h5 className='text-white text-xs font-bold uppercase tracking-wider mb-3'>Newsletter</h5>
                        <form onSubmit={e => e.preventDefault()} className='flex flex-col gap-2'>
                            <input
                                type='email'
                                placeholder='Your email address'
                                className='bg-white/10 border border-white/20 text-white placeholder:text-gray-500 rounded px-3 py-2 text-xs focus:outline-none focus:border-primary'
                            />
                            <button type='submit' className='bg-primary text-white text-xs py-2 rounded font-semibold hover:bg-primary/90 transition-colors'>
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <div className='border-t border-white/10 py-5 text-center text-xs text-gray-500'>
                © 2025 Saree Elegance. All Rights Reserved. Crafted with love for Indian heritage.
            </div>
        </footer>
    )
}

export default Footer
