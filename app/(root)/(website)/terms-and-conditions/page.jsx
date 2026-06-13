import WebsiteBreadcrumb from '@/components/Application/Website/WebsiteBreadcrumb'
import React from 'react'

const breadcrumb = {
    title: 'Terms & Conditions',
    links: [
        { label: 'Terms & Conditions' },
    ]
}

const TermsAndConditions = () => {
    return (
        <div>
            <WebsiteBreadcrumb props={breadcrumb} />
            <div className='lg:px-40 px-5 py-20'>
                <h1 className='text-xl font-semibold mb-3'>Terms & Conditions</h1>

                <p>Welcome to Saree Elegance. By accessing or using our website, you agree to be bound by the following terms and conditions. Please read them carefully.</p>

                <p className='mt-3'>If you do not agree with any part of these terms, please do not use our website.</p>

                <p className='mt-5'><b>1. Use of Our Website:</b></p>
                <ul className='list-disc ps-10 mt-3'>
                    <li>You must be at least 18 years old or visiting under the supervision of a parent or guardian.</li>
                    <li>You agree to use our website for lawful purposes only and not for any fraudulent or harmful activity.</li>
                </ul>

                <p className='mt-5'><b>2. Product Information:</b></p>
                <ul className='list-disc ps-10 mt-3'>
                    <li>We strive to display accurate product details, prices, and availability, but errors may occur.</li>
                    <li>We reserve the right to correct any inaccuracies and update information at any time without prior notice.</li>
                </ul>

                <p className='mt-5'><b>3. Orders & Payments:</b></p>
                <ul className='list-disc ps-10 mt-3'>
                    <li>Placing an order does not guarantee product availability. Orders may be canceled or adjusted if stock is unavailable.</li>
                    <li>All payments must be made through our secure payment gateways. We do not store card information.</li>
                </ul>

                <p className='mt-5'><b>4. Exchange Policy:</b></p>
                <div className='mt-3 bg-amber-50 border border-amber-200 rounded-lg p-5'>
                    <p className='font-bold text-amber-800 mb-2'>⚠️ Important: Please read our exchange policy carefully before placing an order.</p>
                    <ul className='list-none space-y-2 text-sm text-amber-900'>
                        <li><b>7-Day Exchange Window:</b> Exchanges must be requested within <b>7 days</b> of receiving your order. Requests after 7 days will not be accepted under any circumstances.</li>
                        <li><b>Exchange Eligibility:</b> We accept exchange requests <b>only</b> in the following cases:
                            <ul className='list-disc ps-6 mt-1 space-y-1'>
                                <li><b>Damaged Product:</b> The item received has a manufacturing defect, torn fabric, broken embroidery, or physical damage caused during shipping.</li>
                                <li><b>Wrong Product Delivered:</b> You received a different product than what you ordered (wrong color, wrong size, wrong design, or wrong item entirely).</li>
                            </ul>
                        </li>
                        <li><b>Not Eligible for Exchange:</b>
                            <ul className='list-disc ps-6 mt-1 space-y-1'>
                                <li>Change of mind or personal preference</li>
                                <li>Size issues (please refer to our size guide before ordering)</li>
                                <li>Items that have been used, washed, or altered</li>
                                <li>Items without original tags and packaging</li>
                                <li>Color variations due to screen display differences</li>
                            </ul>
                        </li>
                        <li><b>How to Initiate Exchange:</b> Email us at <a href='mailto:hello@sareeelegance.com' className='text-primary underline'>hello@sareeelegance.com</a> within 7 days with your order number, clear photos of the damage/wrong product, and a brief description. Our team will review and respond within 2 business days.</li>
                    </ul>
                    <p className='text-xs text-amber-600 mt-3'>Note: We do not offer cash refunds. All eligible cases will be resolved through product exchange only.</p>
                </div>

                <p className='mt-5'><b>5. Intellectual Property:</b></p>
                <ul className='list-disc ps-10 mt-3'>
                    <li>All content on Saree Elegance, including logos, images, and text, is the property of Saree Elegance and protected by copyright laws.</li>
                    <li>You may not use, copy, or reproduce any material without our written consent.</li>
                </ul>

                <p className='mt-5'><b>6. Limitation of Liability:</b></p>
                <ul className='list-disc ps-10 mt-3'>
                    <li>We are not liable for any damages resulting from the use or inability to use our website or products.</li>
                </ul>

                <p className='mt-5'><b>7. Changes to Terms:</b></p>
                <ul className='list-disc ps-10 mt-3'>
                    <li>We may update these Terms & Conditions at any time. Continued use of the website implies acceptance of the new terms.</li>
                </ul>

                <p className='mt-5'>
                    If you have any questions regarding these terms, please contact our customer support team.
                </p>

                <p className='mt-3'>
                    Thank you for choosing Saree Elegance. We value your trust and are committed to delivering a secure and reliable shopping experience.
                </p>
            </div>
        </div>
    )
}

export default TermsAndConditions
