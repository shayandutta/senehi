'use client'

import { WEBSITE_CART, WEBSITE_CHECKOUT, WEBSITE_PRODUCT_DETAILS, WEBSITE_SHOP } from "@/routes/WebsiteRoute"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { decode } from "entities"
import { HiMinus, HiPlus } from "react-icons/hi2"
import ButtonLoading from "@/components/Application/ButtonLoading"
import { useDispatch, useSelector } from "react-redux"
import { useRouter } from "next/navigation"
import { addIntoCart } from "@/store/reducer/cartReducer"
import { showToast } from "@/lib/showToast"
import { Button } from "@/components/ui/button"
import loadingSvg from '@/public/assets/images/loading.svg'
import ProductReveiw from "@/components/Application/Website/ProductReveiw"
import { IoStar } from "react-icons/io5"
import { FaTruck, FaTag, FaShippingFast } from "react-icons/fa"
import { MdOutlineVerified } from "react-icons/md"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"

const ProductDetails = ({ product, variant, colors, sizes, reviewCount }) => {
    const dispatch = useDispatch()
    const cartStore = useSelector(store => store.cartStore)
    const router = useRouter()

    const [activeThumb, setActiveThumb] = useState()
    const [qty, setQty] = useState(1)
    const [isAddedIntoCart, setIsAddedIntoCart] = useState(false)
    const [isProductLoading, setIsProductLoading] = useState(false)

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
                                className={`rounded-md overflow-hidden border-2 shrink-0 transition-all ${thumb.secure_url === activeThumb ? 'border-primary' : 'border-gray-200 hover:border-gray-400'}`}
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
                        <div className="rounded-xl overflow-hidden border border-gray-100">
                            <img
                                src={activeThumb || '/assets/images/img-placeholder.webp'}
                                alt={product.name}
                                className="w-full max-h-[600px] object-cover object-top"
                            />
                        </div>
                    </div>
                </div>

                {/* Product Info */}
                <div className="md:w-1/2 md:mt-0 mt-6">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full">
                            In Stock
                        </span>
                        <span className="text-xs text-gray-400">SKU: {variant?.sku || 'N/A'}</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-3">{product.name}</h1>

                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <IoStar key={i} size={16} className="text-amber-400" />
                            ))}
                        </div>
                        <span className="text-sm text-gray-500">({reviewCount} Reviews)</span>
                        <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                            <MdOutlineVerified size={16} /> Verified Product
                        </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-3 mb-4 pb-4 border-b">
                        <span className="text-3xl font-bold text-gray-900">{fmt(variant.sellingPrice)}</span>
                        <span className="text-lg line-through text-gray-400">{fmt(variant.mrp)}</span>
                        <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                            -{variant.discountPercentage}% OFF
                        </span>
                    </div>

                    {/* Trust Badges */}
                    <div className="space-y-2 mb-5">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FaTruck size={14} className="text-primary" />
                            <span>Estimate delivery time: <strong>3-5 days International</strong></span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FaTag size={14} className="text-primary" />
                            <span>Use code <strong className="text-primary">WELCOME10</strong> for 10% off on your first order</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FaShippingFast size={14} className="text-primary" />
                            <span>Free shipping &amp; returns: On all orders over ₹999</span>
                        </div>
                    </div>

                    {/* Description preview */}
                    <div className="text-sm text-gray-600 line-clamp-3 mb-5" dangerouslySetInnerHTML={{ __html: decode(product.description) }} />

                    {/* Color */}
                    <div className="mb-4">
                        <p className="text-sm font-semibold mb-2">Color: <span className="font-normal text-gray-600">{variant?.color}</span></p>
                        <div className="flex flex-wrap gap-2">
                            {colors.map(color => (
                                <Link
                                    onClick={() => setIsProductLoading(true)}
                                    href={`${WEBSITE_PRODUCT_DETAILS(product.slug)}?color=${color}&size=${variant.size}`}
                                    key={color}
                                    className={`border py-1 px-4 rounded-full text-sm cursor-pointer transition-all ${color === variant.color ? 'bg-primary text-white border-primary' : 'border-gray-300 hover:border-primary hover:text-primary'}`}
                                >
                                    {color}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Size */}
                    <div className="mb-5">
                        <p className="text-sm font-semibold mb-2">Size: <span className="font-normal text-gray-600">{variant?.size}</span></p>
                        <div className="flex flex-wrap gap-2">
                            {sizes.map(size => (
                                <Link
                                    onClick={() => setIsProductLoading(true)}
                                    href={`${WEBSITE_PRODUCT_DETAILS(product.slug)}?color=${variant.color}&size=${size}`}
                                    key={size}
                                    className={`border py-1 px-4 rounded-full text-sm cursor-pointer transition-all ${size === variant.size ? 'bg-primary text-white border-primary' : 'border-gray-300 hover:border-primary hover:text-primary'}`}
                                >
                                    {size}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Qty */}
                    <div className="mb-5">
                        <p className="text-sm font-semibold mb-2">Quantity</p>
                        <div className="flex items-center h-11 border border-gray-300 rounded-full w-fit">
                            <button type="button" className="h-full w-11 flex justify-center items-center hover:text-primary" onClick={() => setQty(q => Math.max(1, q - 1))}>
                                <HiMinus size={14} />
                            </button>
                            <input type="text" value={qty} readOnly className="w-12 text-center border-none outline-none text-sm font-semibold" />
                            <button type="button" className="h-full w-11 flex justify-center items-center hover:text-primary" onClick={() => setQty(q => q + 1)}>
                                <HiPlus size={14} />
                            </button>
                        </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-3 mb-5">
                        {!isAddedIntoCart ? (
                            <ButtonLoading
                                type="button"
                                text="Add To Cart"
                                className="w-full rounded-full py-6 text-base cursor-pointer border-2 border-primary bg-transparent text-primary hover:bg-primary hover:text-white"
                                onClick={handleAddToCart}
                            />
                        ) : (
                            <Button className="w-full rounded-full py-6 text-base" type="button" asChild>
                                <Link href={WEBSITE_CART}>Go To Cart</Link>
                            </Button>
                        )}
                        <Button className="w-full rounded-full py-6 text-base bg-primary hover:bg-primary/90 cursor-pointer" type="button" onClick={handleBuyNow}>
                            Buy It Now
                        </Button>
                    </div>

                    <p className="text-xs text-gray-400 text-center mb-6">I agree with <Link href="/terms-and-conditions" className="underline hover:text-primary">Terms &amp; Conditions</Link></p>

                    {/* Accordion */}
                    <Accordion type="multiple" defaultValue={['desc']}>
                        <AccordionItem value="desc">
                            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Description</AccordionTrigger>
                            <AccordionContent>
                                <div className="text-sm text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: decode(product.description) }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="shipping">
                            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Shipping and Returns</AccordionTrigger>
                            <AccordionContent>
                                <ul className="text-sm text-gray-600 space-y-2">
                                    <li>• Free shipping on orders above ₹999</li>
                                    <li>• Standard delivery: 5-7 business days</li>
                                    <li>• Express delivery: 2-3 business days (additional charges apply)</li>
                                    <li>• Easy returns within 30 days of delivery</li>
                                </ul>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="return">
                            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Return Policies</AccordionTrigger>
                            <AccordionContent>
                                <ul className="text-sm text-gray-600 space-y-2">
                                    <li>• Items must be returned in original condition with tags</li>
                                    <li>• Returns accepted within 30 days of delivery</li>
                                    <li>• Refund processed within 5-7 business days</li>
                                    <li>• Contact us at returns@sareeelegance.com</li>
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
