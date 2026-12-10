# Zaware website — Navy Sunrise

## What's in this folder

| File | What it does |
|---|---|
| `index.html` | The homepage (styles and scripts are inside this file) |
| `about.html` `services.html` `clients.html` `partner.html` `insights.html` `contact.html` | The inner pages (shared: `assets/style.css`, `site.js`, `net.js`, `fx.css`, `fx.js`) |
| `contact.php` | Sends contact-form messages to your email (runs on Hostinger) |
| `404.html` | "Page not found" page |
| `.htaccess` | Forces HTTPS, caching, security settings (hidden file — keep it!) |
| `robots.txt` | Lets Google index the site |
| `assets/` | Favicon, logo and the preview image shown when the link is shared |
| `.vscode/` | VS Code settings (not needed on the server) |

## 1. Edit before uploading (in VS Code)

1. **Contact details** — in `index.html` and `contact.html`, search for `EDIT:` and change the email and phone number.
   Also search for `info@zaware.org` (appears in the footer too) and replace it.
2. **Where form messages go** — open `contact.php` and change the two lines at the top:
   - `TO_EMAIL` = the inbox that should receive enquiries
   - `FROM_EMAIL` = an email on your own domain, e.g. `no-reply@yourdomain.com`
     (create it in Hostinger → Emails first, otherwise messages may land in spam or not send).
3. **Preview locally** — install the "Live Server" extension, right-click `index.html` → *Open with Live Server*.
   (The contact form only sends once the site is on Hostinger, because it needs PHP.)

## 2. Upload to Hostinger

1. Log in to **hPanel** → **Websites** → your domain → **Files** → **File Manager**.
2. Open the **`public_html`** folder. Delete the default `default.php` / `index.php` if present.
3. Click **Upload** and upload the **zip file**, then right-click it → **Extract**.
   The zip has no outer folder, so `index.html` lands **directly inside `public_html`** — which is exactly what Hostinger needs.
   Delete the zip file afterwards.
4. Turn on SSL: hPanel → **Security → SSL** → install the free SSL certificate.
5. Visit your domain — done. Send yourself a test message from the contact form.

## Troubleshooting

- **Site shows "Index of /" or Hostinger's default page** → `index.html` isn't directly in `public_html`.
- **Too many redirects** → SSL isn't active yet; activate it, or temporarily delete the 3 HTTPS lines in `.htaccess`.
- **Form says it couldn't send** → check `FROM_EMAIL` exists in Hostinger Emails and matches your domain.
- **Can't see `.htaccess` in File Manager** → it's a hidden file; enable *Show hidden files* in settings.


## Notes
- Services last updated from the ZevIQ AI website (custom LMS, SaaS, AI web apps, care management software, AI chatbots, LLM/GPT integration, n8n automation). Education and e-commerce services are still waiting for client answers.
- Brand name is written "Zaware" with a lowercase e everywhere.


## Contact form: how emails reach info@zaware.org

The form works on any host (Vercel, Netlify, Hostinger) through Web3Forms. One-time setup:

1. Go to https://web3forms.com and enter **info@zaware.org**.
2. They email you a free **Access Key**. Confirm it from that inbox.
3. Open `assets/config.js` and replace `PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE` with your key.
4. Upload the site again, then send yourself a test message from the Contact page.

Every submission then arrives in info@zaware.org (the visitor's email is set as the reply address).

If the key is left empty, the form falls back to `contact.php`, which only works on PHP hosting such as Hostinger. It will not work on Vercel.
