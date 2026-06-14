'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { clearCart } from '@/store/reducer/cartReducer'
import { WEBSITE_ORDER_DETAILS, WEBSITE_SHOP, USER_ORDERS } from '@/routes/WebsiteRoute'
import { BsCheckCircle } from 'react-icons/bs'

const PaymentSuccess = () => {
    const dispatch = useDispatch()
    const params = useSearchParams()
    const orderId = params.get('order_id')
    const txnid = params.get('txnid')

    useEffect(() => {
        dispatch(clearCart())
    }, [])

    return (
        <div className='min-h-[80vh] flex items-center justify-center px-4'>
            <div className='max-w-md w-full text-center py-16'>
                <div className='flex justify-center mb-6'>
                    <BsCheckCircle size={72} className='text-green-500' />
                </div>
                <h1 className='text-3xl font-bold text-gray-900 mb-3'>Payment Successful!</h1>
                <p className='text-gray-500 mb-2 text-sm'>
                    Your order has been placed and is being processed.
                </p>
                {txnid && (
                    <p className='text-xs text-gray-400 mb-8'>Transaction ID: <span className='font-mono font-semibold text-gray-600'>{txnid}</span></p>
                )}
                <div className='flex flex-col sm:flex-row gap-3 justify-center mt-6'>
                    {orderId && (
                        <Link
                            href={WEBSITE_ORDER_DETAILS(orderId)}
                            className='bg-primary text-white font-semibold px-8 py-3 text-sm hover:bg-primary/90 transition-colors'
                        >
                            View Order
                        </Link>
                    )}
                    <Link
                        href={USER_ORDERS}
                        className='border-2 border-gray-900 text-gray-900 font-semibold px-8 py-3 text-sm hover:bg-gray-900 hover:text-white transition-colors'
                    >
                        My Orders
                    </Link>
                    <Link
                        href={WEBSITE_SHOP}
                        className='border border-gray-300 text-gray-600 font-semibold px-8 py-3 text-sm hover:border-gray-900 transition-colors'
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default PaymentSuccess
