import { emailShell, button, emailBrand } from './layout.js'

const COPY = {
    awaiting_payment: { h: 'Awaiting payment', l: 'Your order is waiting for the payment to complete.' },
    pending: { h: 'Order confirmed', l: 'We have received your order and it is being prepared for dispatch.' },
    processing: { h: 'Order is being packed', l: 'The seller is carefully packing your order.' },
    shipped: { h: 'Your order has shipped', l: 'Your order is on its way to you.' },
    delivered: { h: 'Order delivered', l: 'Your order has been delivered. We hope you love it — do share a review!' },
    cancelled: { h: 'Order cancelled', l: 'Your order has been cancelled. Any payment made will be refunded as per our policy.' },
    unverified: { h: 'Payment needs verification', l: 'We could not verify the payment for this order yet. Our team is looking into it.' },
}

// data: { order_id, name, status, orderDetailsUrl }
export const orderStatusUpdate = (data) => {
    const B = emailBrand
    const c = COPY[data.status] || { h: `Order ${data.status}`, l: `Your order status has changed to "${data.status}".` }
    const pretty = String(data.status).replace('_', ' ')

    const body = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${B.line};border-radius:8px">
        <tr><td style="padding:16px 18px">
          <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${B.muted}">Order</p>
          <p style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;color:${B.ink}">${data.order_id}</p>
          <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${B.muted}">Current status</p>
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;color:${B.gold};text-transform:capitalize">${pretty}</p>
        </td></tr>
      </table>`

    return emailShell({
        preheader: `Order ${data.order_id} — ${pretty}`,
        heading: c.h,
        intro: `Hi ${data.name || 'there'}, ${c.l}`,
        body,
        cta: button('View order', data.orderDetailsUrl),
    })
}
