import Footer from '@/components/Application/Website/Footer'
import Header from '@/components/Application/Website/Header'
import WhatsAppButton from '@/components/Application/Website/WhatsAppButton'
import React from 'react'
import { Plus_Jakarta_Sans } from 'next/font/google'

const nunito = Plus_Jakarta_Sans({
    weight: ['400', '500', '600', '700', '800'],
    display: 'swap',
    subsets: ['latin']
})

const layout = ({ children }) => {
    return (
        <div className={`${nunito.className} overflow-x-hidden`}>
            <Header />
            <main className='pt-16'>
                {children}
            </main>
            <Footer />
            <WhatsAppButton />
        </div>
    )
}

export default layout