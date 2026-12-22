// Booking confirmation email via Resend (https://resend.com).
// Needs RESEND_API_KEY in the environment. Optional EMAIL_FROM overrides
// the sender; without a verified domain Resend only allows
// onboarding@resend.dev and delivery to the Resend account owner's email.
// Email failure must never fail a booking — callers get { sent: false }.
export async function sendBookingConfirmation({ to, name, bookingCode, serviceName, stylistName, startAt, price }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return { sent: false, reason: 'not_configured' };

  const when = new Date(startAt).toLocaleString('en-GB', {
    timeZone: 'Asia/Karachi',
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });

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
        subject: `Your SalonEase booking is confirmed ✦ ${bookingCode}`,
        html: `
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
          </div>`,
      }),
    });
    if (!res.ok) return { sent: false, reason: `resend_${res.status}` };
    return { sent: true };
  } catch {
    return { sent: false, reason: 'network' };
  }
}
