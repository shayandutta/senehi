import React from 'react'
import Link from 'next/link'
import { WEBSITE_PRODUCT_DETAILS } from '@/routes/WebsiteRoute'
import { IoStar } from 'react-icons/io5'

const ProductBox = ({ product }) => {
    const disc = product?.discountPercentage || 0
    const imgSrc = product?.media?.[0]?.secure_url || '/assets/images/img-placeholder.webp'

    return (
        <div className='group rounded-lg overflow-hidden bg-white border border-gray-100 hover:shadow-lg transition-all duration-300'>
            <Link href={WEBSITE_PRODUCT_DETAILS(product.slug)}>
                <div className='relative overflow-hidden'>
                    {disc > 0 && (
                        <span className='absolute top-3 left-3 z-10 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full'>
                            -{disc}%
                        </span>
                    )}
                    <img
                        src={imgSrc}
                        alt={product?.media?.[0]?.alt || product?.name}
                        className='w-full lg:h-[320px] sm:h-[260px] h-[200px] object-cover object-top group-hover:scale-105 transition-transform duration-500'
                    />
                </div>
                <div className='p-3'>
                    <h4 className='text-sm font-medium text-gray-800 line-clamp-2 mb-1 group-hover:text-primary transition-colors'>
                        {product?.name}
                    </h4>
                    <div className='flex items-center gap-0.5 mb-2'>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <IoStar key={i} size={11} className='text-amber-400' />
                        ))}
                    </div>
                    <p className='flex items-center gap-2 text-sm'>
                        <span className='font-bold text-gray-900'>
                            {product?.sellingPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                        </span>
                        {disc > 0 && (
                            <span className='line-through text-gray-400 text-xs'>
                                {product?.mrp.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            </span>
                        )}
                    </p>
                </div>
            </Link>
        </div>
    )
}

export default ProductBox
