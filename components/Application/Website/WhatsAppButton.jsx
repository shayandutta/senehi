'use client'
import React, { useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { IoMdClose } from 'react-icons/io'

const WHATSAPP_NUMBER = '917970140889'
const WHATSAPP_MESSAGE = 'Hello! I am interested in your saree collection. Can you help me?'

const WhatsAppButton = () => {
    const [showTooltip, setShowTooltip] = useState(false)

    const handleClick = () => {
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
        window.open(url, '_blank')
    }

    return (
        <div className='fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2'>
            {showTooltip && (
                <div className='bg-white rounded-xl shadow-2xl border border-gray-100 p-4 w-64 animate-in slide-in-from-bottom-2'>
                    <div className='flex justify-between items-start mb-2'>
                        <div className='flex items-center gap-2'>
                            <div className='w-8 h-8 bg-green-500 rounded-full flex items-center justify-center'>
                                <FaWhatsapp size={16} className='text-white' />
                            </div>
                            <div>
                                <p className='text-xs font-bold text-gray-800'>Saree Elegance</p>
                                <p className='text-[10px] text-green-500'>● Online</p>
                            </div>
                        </div>
                        <button onClick={() => setShowTooltip(false)}>
                            <IoMdClose size={16} className='text-gray-400 hover:text-gray-600' />
                        </button>
                    </div>
                    <p className='text-xs text-gray-600 mb-3'>Hi there! 👋 Need help with your order or want to know more about our sarees? Chat with us!</p>
                    <button
                        onClick={handleClick}
                        className='w-full bg-green-500 text-white text-xs font-semibold py-2 rounded-lg hover:bg-green-600 transition-colors'
                    >
                        Start Chat
                    </button>
                </div>
            )}
            <button
                onClick={() => setShowTooltip(!showTooltip)}
                className='w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group relative'
                aria-label='Chat on WhatsApp'
            >
                <FaWhatsapp size={28} />
                <span className='absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold'>1</span>
            </button>
        </div>
    )
}

export default WhatsAppButton
