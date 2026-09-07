'use client'

import { WEBSITE_CART, WEBSITE_CHECKOUT, WEBSITE_PRODUCT_DETAILS, WEBSITE_SHOP, WEBSITE_STORE } from "@/routes/WebsiteRoute"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { decode } from "entities"
import { HiMinus, HiPlus } from "react-icons/hi2"
import ButtonLoading from "@/components/Application/ButtonLoading"
import axios from "axios"
import { useDispatch, useSelector } from "react-redux"
import { useRouter } from "next/navigation"
import { addIntoCart } from "@/store/reducer/cartReducer"
import { toggleWishlist } from "@/store/reducer/wishlistReducer"
import { showToast } from "@/lib/showToast"
import { Button } from "@/components/ui/button"
import loadingSvg from '@/public/assets/images/loading.svg'
import ProductReveiw from "@/components/Application/Website/ProductReveiw"
import ProductBox from "@/components/Application/Website/ProductBox"
import { IoStar } from "react-icons/io5"
import { FaTruck, FaTag, FaShippingFast, FaHeart, FaExchangeAlt, FaCcPaypal, FaCcVisa, FaCcMastercard, FaCcAmex } from "react-icons/fa"
import { FiHeart, FiShare2 } from "react-icons/fi"
import { MdOutlineVerified, MdLocalShipping, MdSecurity } from "react-icons/md"
import { RiExchangeLine } from "react-icons/ri"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"

const RECENTLY_VIEWED_KEY = 'recently_viewed_products'

const ProductDetails = ({ product, variant, colors, sizes, reviewCount }) => {
    const dispatch = useDispatch()
    const cartStore = useSelector(store => store.cartStore)
    const auth = useSelector(store => store.authStore.auth)
    const wishlistItems = useSelector(store => store.wishlistStore?.items || [])
    const isWishlisted = wishlistItems.includes(product._id)
    const router = useRouter()

    const [activeThumb, setActiveThumb] = useState()
    const [qty, setQty] = useState(1)
    const [isAddedIntoCart, setIsAddedIntoCart] = useState(false)
    const [isProductLoading, setIsProductLoading] = useState(false)
    const [recentlyViewed, setRecentlyViewed] = useState([])
    const [displayCoupon, setDisplayCoupon] = useState(null)

    useEffect(() => {
        axios.get('/api/coupon/display')
            .then(r => { if (r.data?.success) setDisplayCoupon(r.data.data) })
            .catch(() => {})
    }, [])

    // Zoom state
    const [zoom, setZoom] = useState(false)
    const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 })
    const imgRef = useRef(null)

    useEffect(() => {
        setActiveThumb(variant?.media[0]?.secure_url)
    }, [variant])

    useEffect(() => {
        if (cartStore.count > 0) {
            const exists = cartStore.products.filter(Boolean).findIndex(p => p.productId === product._id && p.variantId === variant._id)
            setIsAddedIntoCart(exists >= 0)
        }
        setIsProductLoading(false)
    }, [variant])

    useEffect(() => {
        localStorage.removeItem(RECENTLY_VIEWED_KEY)
    }, [])

    const handleMouseMove = (e) => {
        if (!imgRef.current) return
        const rect = imgRef.current.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 100
        const y = ((e.clientY - rect.top) / rect.height) * 100
        setZoomPos({ x, y })
    }

    const handleAddToCart = () => {
        dispatch(addIntoCart({
            productId: product._id,
            variantId: variant._id,
            name: product.name,
            url: product.slug,
            size: variant.size,
            color: variant.color,
            mrp: variant.mrp,
            sellingPrice: variant.sellingPrice,
            media: variant?.media[0]?.secure_url,
            qty,
        }))
        setIsAddedIntoCart(true)
        showToast('success', 'Product added into cart.')
    }

    const handleBuyNow = () => {
        if (!auth) {
            window.dispatchEvent(new CustomEvent('openLoginModal', { detail: { message: 'Please login or register to place an order' } }))
            return
        }
        dispatch(addIntoCart({
            productId: product._id,
            variantId: variant._id,
            name: product.name,
            url: product.slug,
            size: variant.size,
            color: variant.color,
            mrp: variant.mrp,
            sellingPrice: variant.sellingPrice,
            media: variant?.media[0]?.secure_url,
            qty,
        }))
        router.push(WEBSITE_CHECKOUT)
    }

    const handleWishlist = () => {
        dispatch(toggleWishlist(product._id))
        showToast('success', isWishlisted ? 'Removed from wishlist.' : 'Added to wishlist!')
    }

    const fmt = (n) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })

    return (
        <div className="lg:px-32 px-4 bg-white min-h-screen">
            {isProductLoading && (
                <div className="fixed top-10 left-1/2 -translate-x-1/2 z-50">
                    <Image src={loadingSvg} width={80} height={80} alt="Loading" />
                </div>
            )}

            {/* Breadcrumb */}
            <div className="py-5 text-sm text-gray-500 flex items-center gap-2">
                <Link href="/" className="hover:text-primary">Home</Link>
                <span>/</span>
                <Link href={WEBSITE_SHOP} className="hover:text-primary">Shop</Link>
                <span>/</span>
                <span className="text-gray-800 font-medium line-clamp-1">{product?.name}</span>
            </div>

            {/* Product Layout */}
            <div className="md:flex justify-between items-start lg:gap-14 gap-6 mb-20">
                {/* Image Gallery */}
                <div className="md:w-1/2 xl:flex xl:justify-center xl:gap-4 md:sticky md:top-24">
                    <div className="flex xl:flex-col items-center xl:gap-3 gap-2 xl:w-24 overflow-auto xl:pb-0 pb-2 order-last xl:order-first">
                        {variant?.media?.map((thumb) => (
                            <button
                                key={thumb._id}
                                onClick={() => setActiveThumb(thumb.secure_url)}
                                className={`overflow-hidden border-2 shrink-0 transition-all ${thumb.secure_url === activeThumb ? 'border-primary' : 'border-gray-200 hover:border-gray-400'}`}
                            >
                                <img
                                    src={thumb?.secure_url || '/assets/images/img-placeholder.webp'}
                                    alt="thumb"
                                    className="w-16 xl:w-20 h-16 xl:h-20 object-cover"
                                />
                            </button>
                        ))}
                    </div>
                    <div className="xl:order-last xl:flex-1 xl:mb-0 mb-4">
                        <div
                            ref={imgRef}
                            className="overflow-hidden border border-gray-100 cursor-crosshair relative"
                            onMouseEnter={() => setZoom(true)}
                            onMouseLeave={() => setZoom(false)}
                            onMouseMove={handleMouseMove}
                            style={{ position: 'relative' }}
                        >
                            <img
                                src={activeThumb || '/assets/images/img-placeholder.webp'}
                                alt={product.name}
                                className="w-full max-h-[600px] object-cover object-top"
                                style={zoom ? {
                                    transform: 'scale(2)',
                                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                                    transition: 'transform 0.1s ease'
                                } : {
                                    transform: 'scale(1)',
                                    transition: 'transform 0.2s ease'
                                }}
                            />
                            {!zoom && (
                                <div className="absolute bottom-3 right-3 bg-black/50 text-white text-[10px] px-2 py-1  font-medium">
                                    Hover to zoom
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Product Info */}
                <div className="md:w-1/2 md:mt-0 mt-6">
                    {/* Badges row */}
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 ">
                            ✓ In Stock
                        </span>
                        <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 ">
                            ⭐ Top Rated
                        </span>
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 ">
                            🏆 Bestseller
                        </span>
                        <span className="text-xs text-gray-400">SKU: {variant?.sku || 'N/A'}</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

                    {/* Rating row */}
                    <div className="flex items-center gap-3 mb-4 flex-wrap">
                        <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <IoStar key={i} size={18} className="text-amber-400" />
                            ))}
                        </div>
                        <span className="text-sm text-gray-600 font-semibold">4.8</span>
                        <span className="text-sm text-gray-400">({reviewCount} Reviews)</span>
                        <span className="text-sm text-green-600 font-semibold flex items-center gap-1">
                            <MdOutlineVerified size={16} /> Verified Product
                        </span>
                    </div>

                    {/* Sold by */}
                    {product?.vendor && product.vendor.status === 'approved' && (
                        <div className="flex items-center gap-2 mb-4 text-sm">
                            <span className="text-gray-500">Sold by</span>
                            <Link href={WEBSITE_STORE(product.vendor.storeSlug)} className="font-semibold text-primary hover:underline flex items-center gap-1">
                                {product.vendor.logo?.url && (
                                    <img src={product.vendor.logo.url} alt={product.vendor.storeName} className="w-5 h-5 rounded-full object-cover" />
                                )}
                                {product.vendor.storeName}
                            </Link>
                        </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-3 mb-5 pb-5 border-b">
                        <span className="text-4xl font-black text-gray-900">{fmt(variant.sellingPrice)}</span>
                        <span className="text-lg line-through text-gray-400">{fmt(variant.mrp)}</span>
                        <span className="bg-red-500 text-white text-sm font-black px-3 py-1 whitespace-nowrap">
                            -{variant.discountPercentage}% OFF
                        </span>
                    </div>

                    {/* Trust badges row */}
                    <div className="grid grid-cols-2 gap-3 mb-5">
                        <div className="flex items-center gap-2 bg-gray-50  p-2.5">
                            <MdLocalShipping size={18} className="text-primary shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-gray-800">Free Shipping</p>
                                <p className="text-[10px] text-gray-400">Orders above ₹999</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-50  p-2.5">
                            <RiExchangeLine size={18} className="text-primary shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-gray-800">All Sales Final</p>
                                <p className="text-[10px] text-gray-400">No return / refund</p>
                            </div>
                        </div>
                        {displayCoupon && (
                            <div className="flex items-center gap-2 bg-gray-50  p-2.5">
                                <FaTag size={14} className="text-primary shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-gray-800">Code: {displayCoupon.code}</p>
                                    <p className="text-[10px] text-gray-400">
                                        {displayCoupon.discountPercentage}% off
                                        {displayCoupon.minShoppingAmount > 0 ? ` on orders above ${fmt(displayCoupon.minShoppingAmount)}` : ''}
                                    </p>
                                </div>
                            </div>
                        )}
                        <div className="flex items-center gap-2 bg-gray-50  p-2.5">
                            <MdSecurity size={18} className="text-primary shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-gray-800">Secure Payment</p>
                                <p className="text-[10px] text-gray-400">100% safe checkout</p>
                            </div>
                        </div>
                    </div>

                    {/* Description preview */}
                    <div className="text-sm text-gray-600 line-clamp-3 mb-5" dangerouslySetInnerHTML={{ __html: decode(product.description) }} />

                    {/* Color */}
                    {colors?.length > 0 && (
                        <div className="mb-4">
                            <p className="text-sm font-bold mb-2">Color: <span className="font-normal text-gray-600">{variant?.color}</span></p>
                            <div className="flex flex-wrap gap-2">
                                {colors.map(color => (
                                    <Link
                                        onClick={() => setIsProductLoading(true)}
                                        href={`${WEBSITE_PRODUCT_DETAILS(product.slug)}?color=${color}${variant.size ? `&size=${variant.size}` : ''}`}
                                        key={color}
                                        className={`border py-1 px-4  text-sm cursor-pointer transition-all ${color === variant.color ? 'bg-primary text-white border-primary' : 'border-gray-300 hover:border-primary hover:text-primary'}`}
                                    >
                                        {color}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Size */}
                    {sizes?.length > 0 && (
                        <div className="mb-5">
                            <p className="text-sm font-bold mb-2">Size: <span className="font-normal text-gray-600">{variant?.size}</span></p>
                            <div className="flex flex-wrap gap-2">
                                {sizes.map(size => (
                                    <Link
                                        onClick={() => setIsProductLoading(true)}
                                        href={`${WEBSITE_PRODUCT_DETAILS(product.slug)}?size=${size}${variant.color ? `&color=${variant.color}` : ''}`}
                                        key={size}
                                        className={`border py-1 px-4  text-sm cursor-pointer transition-all ${size === variant.size ? 'bg-primary text-white border-primary' : 'border-gray-300 hover:border-primary hover:text-primary'}`}
                                    >
                                        {size}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Qty */}
                    <div className="mb-5">
                        <p className="text-sm font-bold mb-2">Quantity</p>
                        <div className="flex items-center h-11 border border-gray-300  w-fit">
                            <button type="button" className="h-full w-11 flex justify-center items-center hover:text-primary" onClick={() => setQty(q => Math.max(1, q - 1))}>
                                <HiMinus size={14} />
                            </button>
                            <input type="text" value={qty} readOnly className="w-12 text-center border-none outline-none text-sm font-bold" />
                            <button type="button" className="h-full w-11 flex justify-center items-center hover:text-primary" onClick={() => setQty(q => q + 1)}>
                                <HiPlus size={14} />
                            </button>
                        </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-3 mb-4">
                        {!isAddedIntoCart ? (
                            <ButtonLoading
                                type="button"
                                text="Add To Cart"
                                className="w-full  py-6 text-base cursor-pointer border-2 border-primary bg-transparent text-primary hover:bg-primary hover:text-white font-bold"
                                onClick={handleAddToCart}
                            />
                        ) : (
                            <Button className="w-full  py-6 text-base font-bold" type="button" asChild>
                                <Link href={WEBSITE_CART}>Go To Cart</Link>
                            </Button>
                        )}
                        <Button className="w-full  py-6 text-base bg-primary hover:bg-primary/90 cursor-pointer font-bold" type="button" onClick={handleBuyNow}>
                            Buy It Now
                        </Button>
                    </div>

                    {/* Payment methods */}
                    <div className="mb-4">
                        <p className="text-sm font-black text-gray-900 uppercase tracking-widest text-center mb-3">We Accept</p>
                        <div className="flex items-center justify-center gap-4">
                            <img src="/assets/company/visa.png" alt="Visa" className="h-14 object-contain" />
                            <img src="/assets/company/MasterCard_Logo.svg.png" alt="Mastercard" className="h-14 object-contain" />
                            <img src="/assets/company/American-Express-Color.png" alt="American Express" className="h-14 object-contain" />
                        </div>
                        <p className="text-center text-sm font-black text-gray-900 mt-2.5 flex items-center justify-center gap-1.5">
                            <FaTruck size={15} className="text-primary" />
                            Cash on Delivery (COD) Also Accepted
                        </p>
                    </div>

                    {/* Wishlist + Share row */}
                    <div className="flex items-center gap-3 mb-5">
                        <button
                            type="button"
                            onClick={handleWishlist}
                            className={`flex items-center gap-2 px-5 py-2.5  border-2 text-sm font-semibold transition-all ${isWishlisted ? 'border-primary bg-primary/10 text-primary' : 'border-gray-300 text-gray-600 hover:border-primary hover:text-primary'}`}
                        >
                            {isWishlisted ? <FaHeart size={14} className="text-primary" /> : <FiHeart size={14} />}
                            {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
                        </button>
                        <button type="button" className="flex items-center gap-2 px-5 py-2.5  border-2 border-gray-300 text-sm font-semibold text-gray-600 hover:border-primary hover:text-primary transition-all">
                            <FiShare2 size={14} />
                            Share
                        </button>
                    </div>

                    <p className="text-xs text-gray-400 text-center mb-6">I agree with <Link href="/terms-and-conditions" className="underline hover:text-primary">Terms &amp; Conditions</Link></p>

                    {/* Accordion */}
                    <Accordion type="multiple" defaultValue={['desc']}>
                        <AccordionItem value="desc">
                            <AccordionTrigger className="text-sm font-bold hover:no-underline">Description</AccordionTrigger>
                            <AccordionContent>
                                <div className="text-sm text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: decode(product.description) }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="shipping">
                            <AccordionTrigger className="text-sm font-bold hover:no-underline">Shipping Information</AccordionTrigger>
                            <AccordionContent>
                                <ul className="text-sm text-gray-600 space-y-2">
                                    <li>• Free shipping on orders above ₹999</li>
                                    <li>• Standard delivery: 5-7 business days</li>
                                    <li>• Express delivery: 2-3 business days (additional charges apply)</li>
                                    <li>• Order tracking available after dispatch</li>
                                </ul>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="return">
                            <AccordionTrigger className="text-sm font-bold hover:no-underline">Exchange &amp; Refund Policy</AccordionTrigger>
                            <AccordionContent>
                                <div className="bg-amber-50 border border-amber-200  p-4 mb-3">
                                    <p className="text-sm font-bold text-amber-800 mb-1">⚠️ All sales are final — please read before ordering</p>
                                    <p className="text-sm text-amber-700">We do <strong>not</strong> offer exchanges, returns or refunds on any order.</p>
                                </div>
                                <ul className="text-sm text-gray-600 space-y-2">
                                    <li className="flex items-start gap-2">
                                        <span className="text-red-500 font-bold mt-0.5">✗</span>
                                        <span>No <strong>exchange</strong> for any reason once an order is placed</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-red-500 font-bold mt-0.5">✗</span>
                                        <span>No <strong>returns</strong> after purchase</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-red-500 font-bold mt-0.5">✗</span>
                                        <span>No <strong>refunds</strong> — cash, store credit or otherwise</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-gray-400 font-bold mt-0.5">•</span>
                                        <span>Handloom items carry natural variation, and screen colours may differ from the actual product — this is not a defect</span>
                                    </li>
                                    <li className="mt-2 text-xs text-gray-400">If a package arrives visibly damaged in transit, email <Link href="mailto:support@senehi.shop" className="text-primary hover:underline">support@senehi.shop</Link> within 48 hours of delivery with the order number and photos. Reviewed at our discretion; any resolution is limited to a replacement of the same item.</li>
                                </ul>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
            </div>

            {/* Reviews */}
            <ProductReveiw productId={product._id} />
        </div>
    )
}

export default ProductDetails
