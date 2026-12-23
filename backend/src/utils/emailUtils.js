import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

export function isEmailConfigured() {
  return Boolean(
    env.smtp.host &&
      env.smtp.user &&
      env.smtp.pass &&
      env.smtp.from,
  )
}

function createTransporter() {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  })
}

export async function verifyEmailConnection() {
  if (!isEmailConfigured()) {
    return { ok: false, reason: 'smtp_not_configured' }
  }
  const transporter = createTransporter()
  await transporter.verify()
  return { ok: true }
}

export async function sendPasswordResetEmail({ to, firstName, resetToken }) {
  const resetUrl = `${env.primaryFrontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`

  if (!isEmailConfigured()) {
    if (env.isDevelopment) {
      // Development-only console notice; never returned in API JSON responses
      console.info(
        `[EMAIL:DEV] SMTP not configured. Password reset link for ${to}: ${resetUrl}`,
      )
    }
    return { delivered: false, reason: 'smtp_not_configured' }
  }

  const transporter = createTransporter()
  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'AUREVA – Password Reset Request',
    text: [
      `Hello ${firstName || 'there'},`,
      '',
      'We received a request to reset your AUREVA account password.',
      `Reset your password using the link below (expires in ${env.resetTokenExpireMinutes} minutes):`,
      resetUrl,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n'),
  })

  return { delivered: true }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatMoney(amount, currency = 'INR') {
  const num = Number(amount || 0)
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    }).format(num)
  } catch {
    return `${currency} ${num.toFixed(2)}`
  }
}

/**
 * Sends a notification to the configured business inbox when a visitor
 * submits the contact form. Never throws — callers should persist the contact
 * message regardless of email transport outcome.
 */
export async function sendContactNotificationEmail({
  referenceId,
  name,
  email,
  phone,
  subject,
  inquiryType,
  message,
  submittedAt,
}) {
  const recipient =
    env.contactNotificationEmail || env.smtp.from || env.smtp.user

  if (!isEmailConfigured() || !recipient) {
    if (env.isDevelopment) {
      console.info(
        `[EMAIL:DEV] SMTP/notification inbox not configured. Contact inquiry ${referenceId} saved.`,
      )
    }
    return { delivered: false, reason: 'smtp_not_configured' }
  }

  const submittedLabel = new Date(submittedAt || Date.now()).toLocaleString(
    'en-IN',
    { dateStyle: 'medium', timeStyle: 'short' },
  )

  const html = `
    <div style="margin:0;padding:32px 16px;background-color:#F4EFE6;font-family:Georgia,'Times New Roman',serif;color:#29251F;">
      <div style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E4D5C2;">
        <div style="background-color:#684B38;padding:24px 32px;text-align:center;">
          <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#F4EFE6;">AUREVA &bull; Furniture &amp; Living</p>
          <h1 style="margin:10px 0 0;font-size:24px;font-weight:normal;color:#F4EFE6;">New Contact Inquiry</h1>
        </div>
        <div style="padding:28px 32px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#29251F;">
          <p style="margin:0 0 18px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A47C59;">Reference: ${escapeHtml(referenceId)}</p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13.5px;">
            <tr><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;color:#684B38;width:130px;"><strong>Name</strong></td><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;color:#684B38;"><strong>Email</strong></td><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;"><a href="mailto:${escapeHtml(email)}" style="color:#684B38;">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;color:#684B38;"><strong>Phone</strong></td><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;">${escapeHtml(phone || 'Not provided')}</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;color:#684B38;"><strong>Inquiry Type</strong></td><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;">${escapeHtml(inquiryType)}</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;color:#684B38;"><strong>Subject</strong></td><td style="padding:8px 0;border-bottom:1px solid #E4D5C2;">${escapeHtml(subject)}</td></tr>
            <tr><td style="padding:8px 0;color:#684B38;"><strong>Submitted</strong></td><td style="padding:8px 0;">${escapeHtml(submittedLabel)}</td></tr>
          </table>
          <div style="background-color:#F4EFE6;border-left:3px solid #A47C59;padding:16px 20px;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#684B38;"><strong>Message</strong></p>
            <p style="margin:0;white-space:pre-line;color:#29251F;">${escapeHtml(message)}</p>
          </div>
          <p style="margin:22px 0 0;font-size:12px;color:#684B38;">Reply directly to this email to respond to ${escapeHtml(name)}.</p>
        </div>
      </div>
    </div>
  `.trim()

  try {
    const transporter = createTransporter()
    await transporter.sendMail({
      from: env.smtp.from,
      to: recipient,
      replyTo: email,
      subject: `AUREVA Inquiry [${inquiryType}]: ${subject}`,
      text: [
        `Reference: ${referenceId}`,
        `Submitted: ${new Date(submittedAt || Date.now()).toISOString()}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        `Inquiry Type: ${inquiryType}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        message,
      ].join('\n'),
      html,
    })
    return { delivered: true }
  } catch (err) {
    if (!env.isTest) {
      console.error('[EMAIL:CONTACT_ERROR]', err?.message || err)
    }
    return { delivered: false, reason: 'smtp_delivery_failed' }
  }
}

/**
 * Sends an order confirmation email to the customer after an order is
 * verified (online Razorpay) or confirmed (COD). Never throws — callers
 * must keep the persisted order regardless of email transport outcome.
 */
export async function sendOrderConfirmationEmail({
  to,
  customerName,
  order,
}) {
  if (!to) {
    return { delivered: false, reason: 'missing_recipient' }
  }

  if (!isEmailConfigured()) {
    if (env.isDevelopment) {
      console.info(
        `[EMAIL:DEV] SMTP not configured. Order confirmation for ${order?.orderNumber} skipped.`,
      )
    }
    return { delivered: false, reason: 'smtp_not_configured' }
  }

  const currency = order?.currency || 'INR'
  const orderNumber = order?.orderNumber || 'AUREVA Order'
  const orderDate = new Date(order?.createdAt || Date.now()).toLocaleDateString(
    'en-IN',
    { day: 'numeric', month: 'long', year: 'numeric' },
  )
  const paymentMethodLabel =
    order?.paymentMethod === 'online'
      ? 'Online Payment (Razorpay)'
      : 'Cash on Delivery'
  const paymentStatusLabel =
    String(order?.paymentStatus || 'pending').toUpperCase()
  const ordersUrl = `${env.primaryFrontendUrl}/account?tab=orders`

  const items = Array.isArray(order?.items) ? order.items : []
  const addr = order?.shippingAddressSnapshot || {}
  const formattedAddress = [
    addr.fullName,
    addr.addressLine1,
    addr.addressLine2,
    [addr.city, addr.state].filter(Boolean).join(', ') +
      (addr.postalCode ? ` - ${addr.postalCode}` : ''),
    addr.country,
    addr.phone ? `Phone: ${addr.phone}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const itemsHtmlRows = items
    .map((item) => {
      const variant = [item.selectedColor, item.selectedMaterial]
        .filter(Boolean)
        .join(' · ')
      const lineTotal =
        item.finalItemTotal ?? Number(item.unitPrice || 0) * Number(item.quantity || 1)
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #E4D5C2;vertical-align:top;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#29251F;">${escapeHtml(item.productNameSnapshot || 'Furniture Piece')}</div>
            ${variant ? `<div style="font-size:12px;color:#684B38;margin-top:2px;">${escapeHtml(variant)}</div>` : ''}
            <div style="font-size:12px;color:#684B38;margin-top:2px;">Qty: ${escapeHtml(item.quantity)} &times; ${escapeHtml(formatMoney(item.unitPrice, currency))}</div>
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #E4D5C2;vertical-align:top;text-align:right;white-space:nowrap;font-size:14px;color:#29251F;">
            ${escapeHtml(formatMoney(lineTotal, currency))}
          </td>
        </tr>`
    })
    .join('')

  const itemsText = items
    .map((item) => {
      const variant = [item.selectedColor, item.selectedMaterial]
        .filter(Boolean)
        .join(' · ')
      const lineTotal =
        item.finalItemTotal ?? Number(item.unitPrice || 0) * Number(item.quantity || 1)
      return `- ${item.productNameSnapshot || 'Furniture Piece'}${variant ? ` (${variant})` : ''} × ${item.quantity} — ${formatMoney(lineTotal, currency)}`
    })
    .join('\n')

  const discountRowHtml =
    Number(order?.discountTotal || 0) > 0
      ? `<tr><td style="padding:5px 0;color:#684B38;">Discount</td><td style="padding:5px 0;text-align:right;color:#684B38;">&minus;${escapeHtml(formatMoney(order.discountTotal, currency))}</td></tr>`
      : ''
  const taxRowHtml =
    Number(order?.taxAmount || 0) > 0
      ? `<tr><td style="padding:5px 0;color:#684B38;">Tax</td><td style="padding:5px 0;text-align:right;color:#29251F;">${escapeHtml(formatMoney(order.taxAmount, currency))}</td></tr>`
      : ''
  const shippingLabel =
    Number(order?.shippingCharge || 0) === 0
      ? 'Free'
      : formatMoney(order.shippingCharge, currency)

  const html = `
    <div style="margin:0;padding:32px 16px;background-color:#F4EFE6;font-family:Georgia,'Times New Roman',serif;color:#29251F;">
      <div style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E4D5C2;">
        <div style="background-color:#684B38;padding:28px 32px;text-align:center;">
          <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:#F4EFE6;">AUREVA &bull; Furniture &amp; Living</p>
          <h1 style="margin:12px 0 4px;font-size:28px;font-weight:normal;color:#F4EFE6;">Thank You for Your Order</h1>
          <p style="margin:0;font-family:Arial,sans-serif;font-size:12.5px;color:#E4D5C2;">Designed for the way you live.</p>
        </div>

        <div style="padding:30px 32px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#29251F;">
          <p style="margin:0 0 14px;">Hello ${escapeHtml(customerName || addr.fullName || 'Valued Client')},</p>
          <p style="margin:0 0 22px;color:#4a4339;">We have received and confirmed your order. Our team is preparing your thoughtfully selected pieces with care.</p>

          <table style="width:100%;border-collapse:collapse;background-color:#F4EFE6;border:1px solid #E4D5C2;margin-bottom:24px;font-size:13px;">
            <tr>
              <td style="padding:12px 16px;border-right:1px solid #E4D5C2;">
                <div style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A47C59;">Order Number</div>
                <div style="margin-top:3px;font-weight:bold;color:#29251F;">${escapeHtml(orderNumber)}</div>
              </td>
              <td style="padding:12px 16px;border-right:1px solid #E4D5C2;">
                <div style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A47C59;">Order Date</div>
                <div style="margin-top:3px;color:#29251F;">${escapeHtml(orderDate)}</div>
              </td>
              <td style="padding:12px 16px;">
                <div style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#A47C59;">Payment</div>
                <div style="margin-top:3px;color:#29251F;">${escapeHtml(paymentStatusLabel)}</div>
              </td>
            </tr>
          </table>

          <h2 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:normal;color:#29251F;border-bottom:1px solid #29251F;padding-bottom:8px;">Ordered Pieces</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:18px;">
            ${itemsHtmlRows}
          </table>

          <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-bottom:24px;">
            <tr><td style="padding:5px 0;color:#684B38;">Subtotal</td><td style="padding:5px 0;text-align:right;color:#29251F;">${escapeHtml(formatMoney(order?.subtotal, currency))}</td></tr>
            ${discountRowHtml}
            <tr><td style="padding:5px 0;color:#684B38;">Delivery (${escapeHtml(order?.deliveryMethod === 'express' ? 'Express' : 'Standard')})</td><td style="padding:5px 0;text-align:right;color:#29251F;">${escapeHtml(shippingLabel)}</td></tr>
            ${taxRowHtml}
            <tr>
              <td style="padding:12px 0 0;border-top:1px solid #29251F;font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#29251F;">Total</td>
              <td style="padding:12px 0 0;border-top:1px solid #29251F;text-align:right;font-size:17px;font-weight:bold;color:#29251F;">${escapeHtml(formatMoney(order?.grandTotal, currency))}</td>
            </tr>
          </table>

          <div style="background-color:#F4EFE6;border:1px solid #E4D5C2;padding:16px 20px;margin-bottom:24px;">
            <div style="font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#A47C59;margin-bottom:6px;">Delivery Address</div>
            <div style="font-size:13px;white-space:pre-line;color:#29251F;">${escapeHtml(formattedAddress)}</div>
            <div style="font-size:12px;color:#684B38;margin-top:8px;">Payment Method: ${escapeHtml(paymentMethodLabel)}</div>
          </div>

          <div style="text-align:center;margin:28px 0 8px;">
            <a href="${escapeHtml(ordersUrl)}" style="display:inline-block;background-color:#29251F;color:#F4EFE6;text-decoration:none;padding:13px 28px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;">View My Orders</a>
          </div>

          <p style="margin:24px 0 0;font-size:12px;color:#684B38;text-align:center;">If you have any questions about your order, simply reply to this email.</p>
        </div>
      </div>
    </div>
  `.trim()

  const text = [
    `Hello ${customerName || addr.fullName || 'Valued Client'},`,
    '',
    'Thank you for your order with AUREVA – Furniture & Living!',
    '',
    `Order Number: ${orderNumber}`,
    `Order Date: ${orderDate}`,
    `Payment Method: ${paymentMethodLabel}`,
    `Payment Status: ${paymentStatusLabel}`,
    '',
    'Ordered Pieces:',
    itemsText,
    '',
    `Subtotal: ${formatMoney(order?.subtotal, currency)}`,
    Number(order?.discountTotal || 0) > 0
      ? `Discount: -${formatMoney(order.discountTotal, currency)}`
      : null,
    `Delivery: ${shippingLabel}`,
    Number(order?.taxAmount || 0) > 0
      ? `Tax: ${formatMoney(order.taxAmount, currency)}`
      : null,
    `Total: ${formatMoney(order?.grandTotal, currency)}`,
    '',
    'Delivery Address:',
    formattedAddress,
    '',
    `Track your order: ${ordersUrl}`,
    '',
    'Warm regards,',
    'AUREVA – Furniture & Living',
  ]
    .filter((line) => line !== null)
    .join('\n')

  try {
    const transporter = createTransporter()
    await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject: `AUREVA Order Confirmed – ${orderNumber}`,
      text,
      html,
    })
    return { delivered: true }
  } catch (err) {
    if (!env.isTest) {
      console.error('[EMAIL:ORDER_ERROR]', err?.message || err)
    }
    return { delivered: false, reason: 'smtp_delivery_failed' }
  }
}
