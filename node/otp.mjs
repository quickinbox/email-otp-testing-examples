// Wait for a verification email and print the one-time code (OTP) and links inside it.
// Node 18+ (built-in fetch), no dependencies.
//
//   node otp.mjs            -> creates a new inbox, prints the address, waits for an email
//   node otp.mjs <local>    -> waits on an existing inbox (the part before @)

const BASE = 'https://quickinbox.net';

async function createInbox(minutes = 10) {
  const res = await fetch(`${BASE}/api/generate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ minutes }),
  });
  if (!res.ok) throw new Error(`createInbox failed: HTTP ${res.status}`);
  const { address } = await res.json();
  return { address, local: address.split('@')[0] };
}

async function waitForEmail(local, { subject = '', timeoutMs = 120_000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(`${BASE}/api/inbox/${local}`);
    if (res.ok) {
      const { messages } = await res.json();
      const hit = messages.find((m) => m.subject.includes(subject));
      if (hit) return hit;
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error('No email arrived in time');
}

const extractCode = (email) => (email.text || '').match(/\b(\d{4,8})\b/)?.[1] ?? null;
const extractLinks = (email) =>
  [...(email.html || '').matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));

let local = process.argv[2];
if (!local) {
  const inbox = await createInbox();
  local = inbox.local;
  console.log(`Send your verification email to: ${inbox.address}`);
}
console.log('Waiting for an email...');
const email = await waitForEmail(local);
console.log(`Subject: ${email.subject}`);
console.log(`Code:    ${extractCode(email) ?? '(none found)'}`);
console.log(`Links:   ${extractLinks(email).join('\n         ') || '(none found)'}`);
