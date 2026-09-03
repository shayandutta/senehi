const COPY = {
    pending: { title: 'Order confirmed', line: 'We have received your order and it is being prepared.' },
    processing: { title: 'Order is being processed', line: 'The seller is packing your order.' },
    shipped: { title: 'Order shipped', line: 'Your order is on its way.' },
    delivered: { title: 'Order delivered', line: 'Your order has been delivered. We hope you love it!' },
    cancelled: { title: 'Order cancelled', line: 'Your order has been cancelled. Any payment will be refunded per our policy.' },
    unverified: { title: 'Payment needs verification', line: 'We could not verify the payment for this order yet.' },
    awaiting_payment: { title: 'Awaiting payment', line: 'Your order is waiting for payment to complete.' },
}

// data: { order_id, name, status, orderDetailsUrl }
export const orderStatusUpdate = (data) => {
    const c = COPY[data.status] || { title: `Order ${data.status}`, line: `Your order status changed to "${data.status}".` }
    return `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#fff">
    <h1 style="font-size:20px;color:#111;margin:0 0 6px">${c.title}</h1>
    <p style="font-size:14px;color:#555;margin:0 0 4px">Hi ${data.name || 'there'},</p>
    <p style="font-size:14px;color:#555;margin:0 0 18px">${c.line}</p>

    <div style="border:1px solid #eee;border-radius:8px;padding:14px;margin-bottom:20px">
        <p style="font-size:13px;color:#999;margin:0 0 4px">Order</p>
        <p style="font-size:15px;color:#111;font-weight:700;margin:0">${data.order_id}</p>
        <p style="font-size:13px;color:#999;margin:10px 0 4px">Status</p>
        <p style="font-size:15px;color:#111;font-weight:700;margin:0;text-transform:capitalize">${String(data.status).replace('_', ' ')}</p>
    </div>

    <a href="${data.orderDetailsUrl}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 28px;border-radius:6px">View order</a>

    <p style="font-size:12px;color:#aaa;margin-top:28px">Senehi</p>
</div>`
}
