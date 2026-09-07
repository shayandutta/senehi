import { emailShell, button, emailBrand } from './layout.js'

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// data: { order_id, payment_id, name, phone, address, items:[{name,qty,sellingPrice,size,color}],
//         subtotal, discount, couponDiscountAmount, totalAmount, orderDetailsUrl }
export const orderConfirmation = (data) => {
    const B = emailBrand

    const rows = (data.items || []).map(it => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid ${B.line};font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${B.text}">
            ${it.name}${(it.size || it.color) ? `<span style="color:${B.muted}"> (${[it.size, it.color].filter(Boolean).join(' / ')})</span>` : ''}
          </td>
          <td style="padding:10px 0;border-bottom:1px solid ${B.line};font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${B.text};text-align:center">${it.qty}</td>
          <td style="padding:10px 0;border-bottom:1px solid ${B.line};font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${B.text};text-align:right;white-space:nowrap">${inr(it.sellingPrice * it.qty)}</td>
        </tr>`).join('')

    const totalRow = (label, value, strong) => `
        <tr>
          <td style="padding:5px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${strong ? B.ink : B.muted};font-weight:${strong ? 700 : 400}">${label}</td>
          <td style="padding:5px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${strong ? B.ink : B.muted};font-weight:${strong ? 700 : 400};text-align:right">${value}</td>
        </tr>`

    const body = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px">
        <tr>
          <td style="padding-bottom:8px;border-bottom:2px solid ${B.ink};font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${B.muted}">Item</td>
          <td style="padding-bottom:8px;border-bottom:2px solid ${B.ink};font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${B.muted};text-align:center">Qty</td>
          <td style="padding-bottom:8px;border-bottom:2px solid ${B.ink};font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${B.muted};text-align:right">Amount</td>
        </tr>
        ${rows}
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">
        ${totalRow('Subtotal', inr(data.subtotal))}
        ${data.discount ? totalRow('Discount', '− ' + inr(data.discount)) : ''}
        ${data.couponDiscountAmount ? totalRow('Coupon', '− ' + inr(data.couponDiscountAmount)) : ''}
        <tr><td colspan="2" style="border-top:1px solid ${B.line};font-size:0;line-height:0;padding-top:8px">&nbsp;</td></tr>
        ${totalRow('Total paid', inr(data.totalAmount), true)}
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${B.bg};border-radius:8px">
        <tr><td style="padding:14px 16px">
          <p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${B.muted}">Shipping to</p>
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:${B.text}">
            ${data.name || ''}${data.phone ? `<br>${data.phone}` : ''}${data.address ? `<br>${data.address}` : ''}
          </p>
        </td></tr>
      </table>`

    const base = (process.env.NEXT_PUBLIC_BASE_URL || 'https://senehi.shop').replace(/\/$/, '')
    const invoiceUrl = `${base}/invoice/${encodeURIComponent(data.order_id)}`

    return emailShell({
        preheader: `Your Senehi order ${data.order_id} is confirmed.`,
        heading: 'Your order is confirmed',
        intro: `Hi ${data.name || 'there'}, thank you for shopping with Senehi. Here is your invoice for order <strong>${data.order_id}</strong>.`,
        body,
        cta: button('Track your order', data.orderDetailsUrl),
        outro: `<a href="${invoiceUrl}" style="color:${B.gold};font-weight:600;text-decoration:none">Download invoice (PDF)</a> &nbsp;·&nbsp; A separate update will reach you each time your order status changes. Payment reference: ${data.payment_id || '—'}.`,
    })
}
