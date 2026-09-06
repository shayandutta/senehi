import React from 'react'
import ProductDetails from './ProductDetails'
import { getProductDetails } from '@/lib/getProductDetails'

const ProductPage = async ({ params, searchParams }) => {
    const { slug } = await params
    const { color, size } = await searchParams

    // direct DB call — no server-to-server HTTP hop
    const data = await getProductDetails(slug, { color, size })

    if (!data) {
        return (
            <div className='flex justify-center items-center py-10 h-[300px]'>
                <h1 className='text-4xl font-semibold'>Data not found.</h1>
            </div>
        )
    }

    return (
        <ProductDetails
            product={JSON.parse(JSON.stringify(data.product))}
            variant={JSON.parse(JSON.stringify(data.variant))}
            colors={data.colors}
            sizes={data.sizes}
            reviewCount={data.reviewCount}
        />
    )
}

export default ProductPage
