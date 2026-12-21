// POST /api/contact - the contact form on /contact.
//
// Cloudflare Pages runs this file (anything in /functions) on its servers. It checks the
// form and emails it to the site owner through Resend (resend.com).
//
// Set these in Cloudflare: Workers & Pages > discreet-coffee-site > Settings > Variables and secrets
//   RESEND_API_KEY  the Resend API key (type: Secret)
//   CONTACT_TO      the address that receives the messages (must be the Resend account's email
//                   while the sender is onboarding@resend.dev)
// Optional:
//   CONTACT_FROM    a sender on a domain verified in Resend, e.g. "Discreet website <contact@...>"

const REASONS = ['Group buy', 'PCB', 'Help with a build', 'Report a bug', 'Other'];
const LIMITS = { name: 100, email: 200, reason: 40, message: 5000 };

const back = (request, query) => Response.redirect(new URL(`/contact?${query}`, request.url).toString(), 303);

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return back(request, 'error=form');
  }
  const field = (k) => String(form.get(k) ?? '').trim();

  // Spam trap: a hidden field people never see. Bots fill it in; pretend it worked.
  if (field('website')) return back(request, 'sent=1');

  const name = field('name'), email = field('email'), reason = field('reason'), message = field('message');
  const tooLong = Object.entries(LIMITS).some(([k, max]) => field(k).length > max);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || !emailOk || !message || tooLong || !REASONS.includes(reason)) return back(request, 'error=fields');

  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return back(request, 'error=setup');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM || 'Discreet website <onboarding@resend.dev>',
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `Discreet contact: ${reason} from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nAbout: ${reason}\n\n${message}\n\n(Sent from the contact form on discreetcoffee.co.uk. Reply to this email to answer them.)`,
    }),
  });
  if (!res.ok) {
    console.log('Resend error', res.status, await res.text());
    return back(request, 'error=send');
  }
  return back(request, 'sent=1');
}

// Anything other than POST: send people to the form.
export function onRequest({ request }) {
  return Response.redirect(new URL('/contact', request.url).toString(), 303);
}
