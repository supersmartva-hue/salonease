// Booking confirmation email.
// Primary: Brevo (https://brevo.com) — free tier, verified single sender
// email can deliver to ANY customer address without owning a domain.
// Needs BREVO_API_KEY and BREVO_SENDER_EMAIL (the verified sender).
// Fallback: Resend — without a verified domain its onboarding sender can
// only deliver to the Resend account owner's email.
// Email failure must never fail a booking — callers get { sent: false }.
export async function sendBookingConfirmation({ to, name, bookingCode, serviceName, stylistName, startAt, price }) {
  if (!to) return { sent: false, reason: 'no_recipient' };

  const when = new Date(startAt).toLocaleString('en-GB', {
    timeZone: 'Asia/Karachi',
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
  const subject = `Your SalonEase booking is confirmed ✦ ${bookingCode}`;
  const html = `
    <div style="font-family:Georgia,serif;background:#171310;color:#f3ead8;padding:40px 28px;max-width:560px;margin:auto">
      <p style="letter-spacing:.3em;text-transform:uppercase;color:#c6a15b;font-size:12px">SalonEase · Lahore</p>
      <h1 style="font-weight:500">You are booked, ${name.split(' ')[0]} ✦</h1>
      <p style="line-height:1.8;color:#e6dbc4">
        <b>${serviceName}</b> with ${stylistName}<br>
        ${when}<br>
        Rs ${Number(price).toLocaleString('en-PK')}
      </p>
      <p style="display:inline-block;border:1px dashed #c6a15b;padding:12px 28px;letter-spacing:.3em;font-size:18px">${bookingCode}</p>
      <p style="line-height:1.8;color:#e6dbc4">
        Please arrive 5 minutes early. You can cancel free of charge up to
        4 hours before your appointment.<br>
        Gulberg III, Lahore · Open Monday to Saturday, 10am – 8pm
      </p>
      <p style="font-style:italic;color:#c6a15b">Come as you are, leave glowing.</p>
    </div>`;


  // 0) Mailjet — delivers to any customer with a verified single sender.
  if (process.env.MAILJET_API_KEY && process.env.MAILJET_SECRET_KEY && process.env.MAILJET_SENDER_EMAIL) {
    try {
      const auth = Buffer.from(`${process.env.MAILJET_API_KEY}:${process.env.MAILJET_SECRET_KEY}`).toString('base64');
      const res = await fetch('https://api.mailjet.com/v3.1/send', {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ Messages: [{ From: { Email: process.env.MAILJET_SENDER_EMAIL, Name: 'SalonEase' }, To: [{ Email: to, Name: name }], Subject: subject, HTMLPart: html }] }),
      });
      if (res.ok) return { sent: true, provider: 'mailjet' };
    } catch { /* fall through */ }
  }

  // 1) Brevo — delivers to any customer email with a verified sender.
  if (process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'SalonEase', email: process.env.BREVO_SENDER_EMAIL },
          to: [{ email: to, name }],
          subject,
          htmlContent: html,
        }),
      });
      if (res.ok) return { sent: true, provider: 'brevo' };
    } catch { /* fall through to Resend */ }
  }

  // 2) Resend fallback.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, reason: 'not_configured' };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'SalonEase <onboarding@resend.dev>',
        to: [to],
        subject,
        html,
      }),
    });
    if (!res.ok) return { sent: false, reason: `resend_${res.status}` };
    return { sent: true, provider: 'resend' };
  } catch {
    return { sent: false, reason: 'network' };
  }
}
