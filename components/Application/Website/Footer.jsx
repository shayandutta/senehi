'use client'
import React from 'react'
import Link from 'next/link'
import { IoLocationOutline, IoTimeOutline } from 'react-icons/io5'
import { MdOutlinePhone, MdOutlineMail } from 'react-icons/md'
import { AiOutlineYoutube } from 'react-icons/ai'
import { FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { TiSocialFacebookCircular } from 'react-icons/ti'
import { FiTwitter } from 'react-icons/fi'
import { USER_DASHBOARD, WEBSITE_HOME, WEBSITE_LOGIN, WEBSITE_REGISTER, WEBSITE_SHOP } from '@/routes/WebsiteRoute'

const categories = [
    { name: 'Uncovered Xorai', slug: 'uncovered-xorai' },
    { name: 'Premium Handloom', slug: 'premium-handloom' },
    { name: 'Miniature Xorai', slug: 'miniature-xorai' },
    { name: 'Budget Gamusa', slug: 'budget-gamusa' },
    { name: 'Bihu and Gifts', slug: 'bihu-and-gifts' },
    { name: 'Bell Metal Crafts', slug: 'bell-metal-crafts' },
]

const WHATSAPP_NUMBER = '917970140889'
const WHATSAPP_MESSAGE = 'Hello! I need help with my order.'

const Footer = () => {
    return (
        <footer className='text-white' style={{ background: '#1A0D04' }}>

            {/* Main footer */}
            <div className='grid lg:grid-cols-5 md:grid-cols-2 grid-cols-1 gap-10 py-14 lg:px-32 px-6'>
                {/* Brand */}
                <div className='lg:col-span-1 md:col-span-2'>
                    <div className='mb-4'>
                        <img src='/assets/senehi/main%20logo.png' alt='Logo' className='h-16 w-auto object-contain' />
                    </div>
                    <p className='text-sm text-white/60 leading-relaxed mb-6'>
                        We only carry designs we believe in — ethically made, authentically crafted. From our looms to your wardrobe, every saree tells a story.
                    </p>
                    <div className='flex gap-4 mb-6'>
                        <Link href="https://youtube.com" target='_blank'><AiOutlineYoutube className='text-white/50 hover:text-white transition-colors' size={22} /></Link>
                        <Link href="https://www.instagram.com/wearzofashion?igsh=bW41YzJ6Nm1ob3g0" target='_blank'><FaInstagram className='text-white/50 hover:text-white transition-colors' size={20} /></Link>
                        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`} target='_blank' rel='noopener noreferrer'>
                            <FaWhatsapp className='text-white/50 hover:text-white transition-colors' size={20} />
                        </a>
                        <Link href="https://facebook.com" target='_blank'><TiSocialFacebookCircular className='text-white/50 hover:text-white transition-colors' size={22} /></Link>
                        <Link href="https://twitter.com" target='_blank'><FiTwitter className='text-white/50 hover:text-white transition-colors' size={20} /></Link>
                    </div>
                    <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-xs font-semibold px-4 py-2  hover:bg-white/20 transition-colors'
                    >
                        <FaWhatsapp size={14} />
                        Chat with Us
                    </a>
                </div>

                {/* Our Company */}
                <div>
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Our Company</h4>
                    <ul className='space-y-3'>
                        <li><Link href="/about-us" className='text-sm text-white/60 hover:text-white transition-colors'>About Us</Link></li>
                        <li><Link href="/privacy-policy" className='text-sm text-white/60 hover:text-white transition-colors'>Privacy Policy</Link></li>
                        <li><Link href="/terms-and-conditions" className='text-sm text-white/60 hover:text-white transition-colors'>Terms &amp; Conditions</Link></li>
                        <li><Link href="/terms-and-conditions" className='text-sm text-white/60 hover:text-white transition-colors'>Exchange Policy</Link></li>
                    </ul>
                </div>

                {/* Quick Links */}
                <div>
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Quick Links</h4>
                    <ul className='space-y-3'>
                        <li><Link href={WEBSITE_HOME} className='text-sm text-white/60 hover:text-white transition-colors'>Home</Link></li>
                        <li><Link href={WEBSITE_SHOP} className='text-sm text-white/60 hover:text-white transition-colors'>Shop</Link></li>
                        <li><Link href={WEBSITE_REGISTER} className='text-sm text-white/60 hover:text-white transition-colors'>Register</Link></li>
                        <li><Link href={WEBSITE_LOGIN} className='text-sm text-white/60 hover:text-white transition-colors'>Login</Link></li>
                        <li><Link href={USER_DASHBOARD} className='text-sm text-white/60 hover:text-white transition-colors'>My Account</Link></li>
                    </ul>
                </div>

                {/* Shop Categories */}
                <div>
                    <h4 className='text-white font-bold uppercase tracking-widest text-xs mb-5'>Categories</h4>
                    <ul className='space-y-3'>
                        {categories.slice(0, 6).map(cat => (
                            <li key={cat.slug}>
                                <Link href={`${WEBSITE_SHOP}?category=${cat.slug}`} className='text-sm text-white/60 hover:text-white transition-colors'>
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
                        <li className='flex gap-2 text-white/60 text-sm'>
                            <IoLocationOutline size={16} className='mt-0.5 shrink-0 text-white/50' />
                            <span>Arjun Nagar Shopping Centre, Shop No. 6, Sagar to Puna Road, Surat, Gujarat 395010</span>
                        </li>
                        <li className='flex gap-2 text-white/60 text-sm'>
                            <MdOutlinePhone size={16} className='mt-0.5 shrink-0 text-white/50' />
                            <Link href="tel:+917970140889" className='hover:text-white transition-colors'>+91 79701 40889</Link>
                        </li>
                        <li className='flex gap-2 text-white/60 text-sm'>
                            <MdOutlineMail size={16} className='mt-0.5 shrink-0 text-white/50' />
                            <Link href="mailto:wearzofashion@gmail.com" className='hover:text-white transition-colors'>wearzofashion@gmail.com</Link>
                        </li>
                        <li className='flex gap-2 text-white/60 text-sm'>
                            <span className='text-white/50 text-xs mt-0.5 shrink-0 font-bold'>GST</span>
                            <span>23INBPK3165G125</span>
                        </li>
                    </ul>

                    {/* Store hours */}
                    <div className='bg-white/5  p-4 border border-white/10'>
                        <div className='flex items-center gap-2 mb-3'>
                            <IoTimeOutline size={16} className='text-white/50' />
                            <h5 className='text-white text-xs font-bold uppercase tracking-wider'>Store Hours</h5>
                        </div>
                        <ul className='space-y-1.5 text-xs'>
                            <li className='flex justify-between'>
                                <span className='text-white/50'>Mon – Sat</span>
                                <span className='text-white font-semibold'>10:00 AM – 8:00 PM</span>
                            </li>
                            <li className='flex justify-between'>
                                <span className='text-white/50'>Sunday</span>
                                <span className='text-white font-semibold'>11:00 AM – 6:00 PM</span>
                            </li>
                            <li className='flex justify-between'>
                                <span className='text-white/50'>Public Holidays</span>
                                <span className='text-white/70 font-semibold'>Closed</span>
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
                                className='bg-white/10 border border-white/20 text-white placeholder:text-white/30 px-3 py-2 text-xs focus:outline-none focus:border-white/50'
                            />
                            <button type='submit' className='bg-white text-gray-900 text-xs py-2 font-bold hover:bg-white/90 transition-colors'>
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <div className='border-t border-white/10 py-5 text-center text-xs text-white/40'>
                © {new Date().getFullYear()} Senehi. All Rights Reserved. Crafted with love for Assamese heritage.
            </div>
        </footer>
    )
}

export default Footer
