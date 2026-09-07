import Link from 'next/link'
import axios from 'axios'
import CTABanner from './CTABanner'

// Homepage advertisement slot (below "Steal the Deal").
// Image is uploaded by the superadmin from Banners → Advertisement.
// Falls back to the built-in CTA block until an image is set.
const AdvertisementBanner = async () => {
    let ad = null
    try {
        const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/ad-banner`, { timeout: 8000 })
        if (data?.success) ad = data.data
    } catch (_) {
        // ignore — fall through to fallback
    }

    const desktop = ad?.desktop?.secure_url
    const mobile = ad?.mobile?.secure_url

    if (!desktop && !mobile) return <CTABanner />

    const href = ad?.href || '/shop'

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
