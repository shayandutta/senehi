const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// data: { order_id, payment_id, name, email, phone, address, items:[{name,qty,sellingPrice}],
//         subtotal, discount, couponDiscountAmount, totalAmount, orderDetailsUrl }
export const orderConfirmation = (data) => {
    const rows = (data.items || []).map(it => `
        <tr>
            <td style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px;color:#333">${it.name}${it.size || it.color ? ` <span style="color:#999">(${[it.size, it.color].filter(Boolean).join(' / ')})</span>` : ''}</td>
            <td style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px;color:#333;text-align:center">${it.qty}</td>
            <td style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px;color:#333;text-align:right">${inr(it.sellingPrice * it.qty)}</td>
        </tr>`).join('')

    const line = (label, value, strong) => `
        <tr>
            <td style="padding:4px 0;font-size:14px;color:#555">${label}</td>
            <td style="padding:4px 0;font-size:14px;color:${strong ? '#000' : '#555'};text-align:right;font-weight:${strong ? '700' : '400'}">${value}</td>
        </tr>`

    return `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#fff">
    <h1 style="font-size:20px;color:#111;margin:0 0 4px">Thank you for your order!</h1>
    <p style="font-size:14px;color:#666;margin:0 0 20px">Order <strong>${data.order_id}</strong> is confirmed. Here is your invoice.</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:16px">
        <thead>
            <tr>
                <th style="text-align:left;font-size:12px;color:#999;text-transform:uppercase;letter-spacing:1px;padding-bottom:6px;border-bottom:2px solid #111">Item</th>
                <th style="text-align:center;font-size:12px;color:#999;text-transform:uppercase;letter-spacing:1px;padding-bottom:6px;border-bottom:2px solid #111">Qty</th>
                <th style="text-align:right;font-size:12px;color:#999;text-transform:uppercase;letter-spacing:1px;padding-bottom:6px;border-bottom:2px solid #111">Amount</th>
            </tr>
        </thead>
        <tbody>${rows}</tbody>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px">
        ${line('Subtotal', inr(data.subtotal))}
        ${data.discount ? line('Discount', '- ' + inr(data.discount)) : ''}
        ${data.couponDiscountAmount ? line('Coupon', '- ' + inr(data.couponDiscountAmount)) : ''}
        ${line('Total Paid', inr(data.totalAmount), true)}
    </table>

    <div style="background:#f7f7f7;border-radius:8px;padding:14px;margin-bottom:20px">
        <p style="font-size:12px;color:#999;text-transform:uppercase;letter-spacing:1px;margin:0 0 6px">Shipping to</p>
        <p style="font-size:14px;color:#333;margin:0;line-height:1.5">
            ${data.name}<br>${data.phone || ''}<br>${data.address || ''}
        </p>
    </div>

    <a href="${data.orderDetailsUrl}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 28px;border-radius:6px">Track your order</a>

    <p style="font-size:12px;color:#aaa;margin-top:28px">Payment ref: ${data.payment_id || '-'} · Senehi</p>
</div>`
}
