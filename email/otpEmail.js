import { emailShell, emailBrand } from './layout.js'

export const otpEmail = (otp) => {
    const B = emailBrand

    const body = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${B.bg};border-radius:10px">
        <tr><td align="center" style="padding:26px 16px">
          <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${B.muted}">Your verification code</p>
          <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:700;letter-spacing:10px;color:${B.ink}">${otp}</p>
        </td></tr>
      </table>
      <p style="margin:18px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:${B.muted}">
        This code is valid for a short time. If you didn't request it, you can safely ignore this email — no changes will be made to your account.
      </p>`

    return emailShell({
        preheader: `Your Senehi verification code is ${otp}`,
        heading: 'Verify it’s you',
        intro: 'Use the code below to continue signing in to your Senehi account.',
        body,
    })
}
