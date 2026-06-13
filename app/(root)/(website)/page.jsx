import MainSlider from '@/components/Application/Website/MainSlider'
import MarqueeBar from '@/components/Application/Website/MarqueeBar'
import CategoryCircles from '@/components/Application/Website/CategoryCircles'
import FeaturedProduct from '@/components/Application/Website/FeaturedProduct'
import BrandTagline from '@/components/Application/Website/BrandTagline'
import BestSelling from '@/components/Application/Website/BestSelling'
import FlashSaleBanner from '@/components/Application/Website/FlashSaleBanner'
import CTABanner from '@/components/Application/Website/CTABanner'
import Testimonial from '@/components/Application/Website/Testimonial'
import VideoSection from '@/components/Application/Website/VideoSection'
import InstagramSection from '@/components/Application/Website/InstagramSection'
import { GiReturnArrow } from 'react-icons/gi'
import { FaShippingFast } from 'react-icons/fa'
import { BiSupport } from 'react-icons/bi'
import { TbCreditCard } from 'react-icons/tb'

const Home = () => {
    return (
        <>
            {/* Hero Slider */}
            <section>
                <MainSlider />
            </section>

            {/* Announcement Marquee */}
            <MarqueeBar />

            {/* Category Circles */}
            <CategoryCircles />

            {/* Curated For You */}
            <FeaturedProduct title="Curated for You" limit={8} />

            {/* Best Selling Slider */}
            <section className='bg-[#fdf8f5]'>
                <BestSelling />
            </section>

            {/* Brand Tagline */}
            <BrandTagline />

            {/* Video Section */}
            <VideoSection />

            {/* Top Trending Collection */}
            <FeaturedProduct title="Top Trending Collection" limit={4} />

            {/* Flash Sale Banner */}
            <FlashSaleBanner />

            {/* Featured Collection */}
            <FeaturedProduct title="Featured Collection" limit={8} />

            {/* Happy Customers / Testimonials */}
            <Testimonial />

            {/* Instagram Integration */}
            <InstagramSection />

            {/* CTA Banner */}
            <CTABanner />

            {/* Trust Badges */}
            <section className='lg:px-32 px-4 border-t py-12 bg-white'>
                <div className='grid lg:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-8'>
                    {[
                        { icon: <FaShippingFast size={28} />, title: 'Free Shipping', desc: 'For orders over ₹999' },
                        { icon: <GiReturnArrow size={28} />, title: '7-Day Exchange', desc: 'For damaged or wrong items only' },
                        { icon: <BiSupport size={28} />, title: 'Support Online', desc: '24 hours a day, 7 days a week' },
                        { icon: <TbCreditCard size={28} />, title: 'Flexible Payment', desc: 'Pay with multiple credit cards' },
                    ].map(({ icon, title, desc }) => (
                        <div key={title} className='flex items-start gap-4'>
                            <div className='text-primary mt-1'>{icon}</div>
                            <div>
                                <h3 className='font-semibold text-gray-900'>{title}</h3>
                                <p className='text-sm text-gray-500'>{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </>
    )
}

export default Home
