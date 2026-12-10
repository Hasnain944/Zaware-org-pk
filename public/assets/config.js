/* ===========================================================
   Zaware contact form settings
   1. Go to https://web3forms.com and enter info@zaware.org
   2. They email you a free "Access Key"
   3. Paste it below, replacing the text between the quotes
   After that, every form submission arrives in info@zaware.org
   =========================================================== */
window.ZAWARE_FORM = {
  accessKey: 'PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE',
  email: 'info@zaware.org'
};

/* Sends the contact form. Uses Web3Forms when the key is set (works on Vercel,
   Netlify, anywhere). Otherwise falls back to contact.php (PHP hosting such as Hostinger). */
window.zSend = async function (form) {
  const c = window.ZAWARE_FORM, d = new FormData(form);
  if (d.get('website')) return { ok: true };            // spam trap: bots fill this hidden field
  const fail = 'Sorry, your message could not be sent. Please email us directly at ' + c.email + '.';
  const useWeb3 = c.accessKey && !/PASTE/i.test(c.accessKey);
  try {
    if (useWeb3) {
      d.append('access_key', c.accessKey);
      d.append('subject', 'New website enquiry: ' + (d.get('topic') || 'General'));
      d.append('from_name', 'Zaware Website');
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: d, headers: { Accept: 'application/json' } });
      const j = await r.json().catch(() => ({}));
      if (!j.success) console.error('Zaware form: Web3Forms refused the message ->', j.message || r.status);
      return j.success ? { ok: true } : { ok: false, error: fail };
    }
    console.warn('Zaware form: no Web3Forms access key found in assets/config.js, so the form is using contact.php (this does not work on Vercel).');
    const r = await fetch(form.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    return r.ok && j.ok ? { ok: true } : { ok: false, error: j.error || fail };
  } catch (e) { return { ok: false, error: fail }; }
};
