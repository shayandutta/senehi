// Shared enterprise email shell — table-based, inline styles, 600px,
// bulletproof button, branded header/footer. All templates render through this.

const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://senehi.shop'
export const LOGO_URL = `${BASE}/assets/senehi/main%20logo.png`

const BRAND = {
    gold: '#C9A543',
    ink: '#1A0D04',
    text: '#2b2b2b',
    muted: '#8a8a8a',
    line: '#ececec',
    bg: '#f4f2ee',
}

const STORE = {
    name: 'Senehi',
    tagline: 'Tradition · Elegance · Affection',
    address: 'Arjun Nagar Shopping Centre, Shop No. 6, Sagar to Puna Road, Surat, Gujarat 395010',
    phone: '+91 79701 40889',
    email: 'support@senehi.shop',
    web: BASE,
}

// bulletproof CTA button
export const button = (label, href) => `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0">
  <tr>
    <td align="center" bgcolor="${BRAND.ink}" style="border-radius:6px">
      <a href="${href}" target="_blank"
         style="display:inline-block;padding:13px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:6px">
        ${label}
      </a>
    </td>
  </tr>
</table>`

/**
 * @param {object} o
 * @param {string} o.preheader  hidden inbox-preview text
 * @param {string} o.heading    big title inside the card
 * @param {string} o.intro      one/two lines under the heading
 * @param {string} o.body       arbitrary HTML block (tables etc.)
 * @param {string} [o.cta]      pre-rendered button() html
 * @param {string} [o.outro]    closing line above the sign-off
 */
export const emailShell = ({ preheader = '', heading, intro = '', body = '', cta = '', outro = '' }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.bg};-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${BRAND.bg}">${preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.bg}">
    <tr>
      <td align="center" style="padding:28px 12px">

        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%">

          <!-- header -->
          <tr>
            <td align="center" style="padding:8px 0 20px">
              <img src="${LOGO_URL}" alt="${STORE.name}" width="150" style="display:block;width:150px;max-width:60%;height:auto">
              <div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${BRAND.gold};margin-top:6px">${STORE.tagline}</div>
            </td>
          </tr>

          <!-- card -->
          <tr>
            <td style="background:#ffffff;border-radius:12px;border:1px solid ${BRAND.line}">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="height:5px;background:${BRAND.gold};border-radius:12px 12px 0 0;font-size:0;line-height:0">&nbsp;</td></tr>
                <tr>
                  <td style="padding:32px 36px">
                    <h1 style="margin:0 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.3;color:${BRAND.ink}">${heading}</h1>
                    ${intro ? `<p style="margin:0 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:${BRAND.text}">${intro}</p>` : ''}
                    ${body}
                    ${cta ? `<div style="margin:24px 0 6px">${cta}</div>` : ''}
                    ${outro ? `<p style="margin:20px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:${BRAND.text}">${outro}</p>` : ''}
                    <p style="margin:26px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:${BRAND.text}">
                      Warm regards,<br><strong>Team ${STORE.name}</strong>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- footer -->
          <tr>
            <td style="padding:22px 36px 4px">
              <p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${BRAND.muted}">
                <a href="${STORE.web}" style="color:${BRAND.gold};text-decoration:none">${STORE.web.replace('https://', '')}</a>
                &nbsp;·&nbsp; <a href="mailto:${STORE.email}" style="color:${BRAND.muted};text-decoration:none">${STORE.email}</a>
                &nbsp;·&nbsp; ${STORE.phone}
              </p>
              <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${BRAND.muted}">${STORE.address}</p>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#b3b3b3">
                You are receiving this email because you placed an order or created an account at ${STORE.name}.
                © ${new Date().getFullYear()} ${STORE.name}. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

export const emailBrand = BRAND
