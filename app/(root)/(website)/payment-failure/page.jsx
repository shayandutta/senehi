'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { WEBSITE_CHECKOUT, WEBSITE_SHOP } from '@/routes/WebsiteRoute'
import { BsXCircle } from 'react-icons/bs'

const PaymentFailure = () => {
    const params = useSearchParams()
    const txnid = params.get('txnid')
    const reason = params.get('reason')

    return (
        <div className='min-h-[80vh] flex items-center justify-center px-4'>
            <div className='max-w-md w-full text-center py-16'>
                <div className='flex justify-center mb-6'>
                    <BsXCircle size={72} className='text-red-500' />
                </div>
                <h1 className='text-3xl font-bold text-gray-900 mb-3'>Payment Failed</h1>
                <p className='text-gray-500 mb-2 text-sm'>
                    {reason ? decodeURIComponent(reason) : 'Your payment could not be processed. No amount has been deducted.'}
                </p>
                {txnid && (
                    <p className='text-xs text-gray-400 mb-8'>Transaction ID: <span className='font-mono font-semibold text-gray-600'>{txnid}</span></p>
                )}
                <div className='flex flex-col sm:flex-row gap-3 justify-center mt-6'>
                    <Link
                        href={WEBSITE_CHECKOUT}
                        className='bg-primary text-white font-semibold px-8 py-3 text-sm hover:bg-primary/90 transition-colors'
                    >
                        Try Again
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

export default PaymentFailure
