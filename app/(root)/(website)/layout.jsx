import Footer from '@/components/Application/Website/Footer'
import Header from '@/components/Application/Website/Header'
import WhatsAppButton from '@/components/Application/Website/WhatsAppButton'
import React from 'react'
import { Nunito } from 'next/font/google'

const nunito = Nunito({
    weight: ['400', '500', '600', '700', '800', '900'],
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