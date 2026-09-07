import axios from 'axios'
import PrintButton from './PrintButton'

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const STORE = {
    name: 'Senehi',
    line: 'Tradition · Elegance · Affection',
    address: 'Arjun Nagar Shopping Centre, Shop No. 6, Sagar to Puna Road, Surat, Gujarat 395010',
    email: 'support@senehi.shop',
    phone: '+91 79701 40889',
    gst: '23INBPK3165G125',
}

export const metadata = { title: 'Invoice · Senehi' }

const Invoice = async ({ params }) => {
    const { order_id } = await params

    let order = null
    try {
        const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/orders/get/${order_id}`)
        if (data?.success) order = data.data
    } catch (_) {}

    if (!order) {
        return (
            <div className="max-w-2xl mx-auto py-24 px-6 text-center">
                <h1 className="text-2xl font-semibold text-red-500">Invoice not found</h1>
                <p className="text-gray-500 mt-2">We couldn't find an order for <code>{order_id}</code>.</p>
            </div>
        )
    }

    const items = order.products || []
    const date = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
    const shipTo = [
        order.name,
        order.phone,
        order.ordernote,
        [order.city, order.state, order.pincode].filter(Boolean).join(', '),
        order.country || 'India',
    ].filter(Boolean)

    return (
        <>
            <style>{`
                @media print {
                    header, footer, nav, .no-print { display: none !important; }
                    body { background: #fff !important; }
                    .invoice-sheet { box-shadow: none !important; border: none !important; margin: 0 !important; }
                }
                @page { margin: 14mm; }
            `}</style>

            <div className="bg-gray-50 min-h-screen py-10 px-4">
                <div className="max-w-3xl mx-auto mb-4 flex justify-end no-print">
                    <PrintButton />
                </div>

                <div className="invoice-sheet max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-8 sm:p-12 shadow-sm text-gray-800">
                    {/* header */}
                    <div className="flex flex-wrap justify-between items-start gap-6 pb-6 border-b-2 border-gray-900">
                        <div>
                            <p className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>{STORE.name}</p>
                            <p className="text-[11px] uppercase tracking-[0.2em] text-amber-700 mt-1">{STORE.line}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-widest text-gray-400">Tax Invoice</p>
                            <p className="text-lg font-bold font-mono mt-1">{order.order_id}</p>
                            <p className="text-xs text-gray-500 mt-1">{date}</p>
                        </div>
                    </div>

                    {/* parties */}
                    <div className="grid sm:grid-cols-2 gap-6 py-6 text-sm">
                        <div>
                            <p className="text-[11px] uppercase tracking-widest text-gray-400 mb-1.5">Billed / Shipped to</p>
                            {shipTo.map((l, i) => (
                                <p key={i} className={i === 0 ? 'font-semibold' : 'text-gray-600'}>{l}</p>
                            ))}
                            <p className="text-gray-600">{order.email}</p>
                        </div>
                        <div className="sm:text-right">
                            <p className="text-[11px] uppercase tracking-widest text-gray-400 mb-1.5">From</p>
                            <p className="font-semibold">{STORE.name}</p>
                            <p className="text-gray-600">{STORE.address}</p>
                            <p className="text-gray-600">{STORE.email} · {STORE.phone}</p>
                            <p className="text-gray-600">GST: {STORE.gst}</p>
                        </div>
                    </div>

                    {/* payment meta */}
                    <div className="flex flex-wrap gap-x-8 gap-y-1 text-xs text-gray-500 pb-6 border-b border-gray-200">
                        <span>Payment ref: <b className="text-gray-700 font-mono">{order.payment_id || '—'}</b></span>
                        <span>Payment: <b className="text-gray-700 capitalize">{order.paymentStatus || 'pending'}</b></span>
                        <span>Order status: <b className="text-gray-700 capitalize">{String(order.status || '').replace('_', ' ')}</b></span>
                    </div>

                    {/* items */}
                    <table className="w-full text-sm mt-6">
                        <thead>
                            <tr className="text-left text-[11px] uppercase tracking-widest text-gray-400 border-b border-gray-300">
                                <th className="py-2">Item</th>
                                <th className="py-2 text-center">Qty</th>
                                <th className="py-2 text-right">Unit price</th>
                                <th className="py-2 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((it, i) => (
                                <tr key={i} className="border-b border-gray-100">
                                    <td className="py-3 pr-3">{it.name}</td>
                                    <td className="py-3 text-center">{it.qty}</td>
                                    <td className="py-3 text-right">{inr(it.sellingPrice)}</td>
                                    <td className="py-3 text-right whitespace-nowrap">{inr(it.sellingPrice * it.qty)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* totals */}
                    <div className="flex justify-end mt-6">
                        <table className="text-sm w-full sm:w-72">
                            <tbody>
                                <tr><td className="py-1 text-gray-500">Subtotal</td><td className="py-1 text-right">{inr(order.subtotal)}</td></tr>
                                {order.discount ? <tr><td className="py-1 text-gray-500">Discount</td><td className="py-1 text-right">− {inr(order.discount)}</td></tr> : null}
                                {order.couponDiscountAmount ? <tr><td className="py-1 text-gray-500">Coupon</td><td className="py-1 text-right">− {inr(order.couponDiscountAmount)}</td></tr> : null}
                                <tr className="border-t border-gray-300">
                                    <td className="pt-2 font-bold">Total paid</td>
                                    <td className="pt-2 text-right font-bold">{inr(order.totalAmount)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <p className="text-xs text-gray-400 mt-10 pt-6 border-t border-gray-200 text-center">
                        This is a computer-generated invoice and does not require a signature. All sales are final —
                        no exchange, return or refund. Thank you for shopping with {STORE.name}.
                    </p>
                </div>
            </div>
        </>
    )
}

export default Invoice
