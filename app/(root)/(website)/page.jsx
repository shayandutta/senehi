import HeroBannerVideo from '@/components/Application/Website/HeroBannerVideo'
import CategoryCircles from '@/components/Application/Website/CategoryCircles'
import BestSelling from '@/components/Application/Website/BestSelling'
import StealTheDeal from '@/components/Application/Website/StealTheDeal'
import CTABanner from '@/components/Application/Website/CTABanner'
import FanCarousel from '@/components/Application/Website/FanCarousel'
import ShopBySize from '@/components/Application/Website/ShopBySize'
import Testimonial from '@/components/Application/Website/Testimonial'
import AutoLoginPopup from '@/components/Application/Website/AutoLoginPopup'
import { GiReturnArrow } from 'react-icons/gi'
import { FaShippingFast } from 'react-icons/fa'
import { BiSupport } from 'react-icons/bi'
import { TbCreditCard } from 'react-icons/tb'

const Home = () => {
    return (
        <div className='bg-white'>
            <AutoLoginPopup />
            {/* Hero pulled up to sit behind transparent fixed header */}
            <div className='-mt-16'>
                <HeroBannerVideo />
            </div>

            <CategoryCircles />
            <StealTheDeal />
            <CTABanner />
            <FanCarousel />
            <ShopBySize />

            {/* Bestsellers */}
            <section className='py-12'>
                <BestSelling />
            </section>

            {/* Testimonials + Trust Badges — single gradient block */}
            <div style={{ background: 'linear-gradient(180deg, #f9b8d4 0%, #fad4e8 50%, #f9b8d4 100%)' }}>
            <Testimonial />

            {/* Trust Badges */}
            <section className='lg:px-32 px-4 py-12'>
                <div className='grid lg:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-8'>
                    {[
                        { icon: <FaShippingFast size={28} />, title: 'Free Shipping', desc: 'For orders over ₹999' },
                        { icon: <GiReturnArrow size={28} />, title: '7-Day Exchange', desc: 'For damaged or wrong items only' },
                        { icon: <BiSupport size={28} />, title: 'Support Online', desc: '24 hours a day, 7 days a week' },
                        { icon: <TbCreditCard size={28} />, title: 'Flexible Payment', desc: 'Pay with multiple credit cards' },
                    ].map(({ icon, title, desc }) => (
                        <div key={title} className='flex items-start gap-4'>
                            <div className='text-gray-900 mt-1'>{icon}</div>
                            <div>
                                <h3 className='font-semibold text-gray-900'>{title}</h3>
                                <p className='text-sm text-black/60'>{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
            </div>
        </div>
    )
}

export default Home
