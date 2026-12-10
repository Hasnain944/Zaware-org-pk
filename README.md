# Zaware — React + Express + SQLite + Admin Panel

This project is rebuilt from the Zaware ZIP you uploaded. It keeps the original Zaware HTML, CSS, JavaScript, images and page layouts in `legacy/`, and uses them inside a React/Vite application. An Express API and SQLite database provide the backend.

## What is included

- Original public website pages: Home, About, Services, Clients, Insights, Partnership and Contact
- Original design assets, styles, navigation and page scripts preserved
- React + Vite frontend
- Express backend API
- SQLite database, created automatically on first start
- Admin login and dashboard
- Contact enquiries saved to the database; admin can view, update status and delete them
- Page content editor for all seven original pages
- Add, edit, publish/hide and delete Clients, Services and Insights
- Clients automatically update every client card grid, the shared responsive network diagram on Home and About, client navigation dropdown, footer list and client counter. The network keeps Zaware’s four core divisions; a client in a new category gets its own category branch.
- Services automatically update home cards, division tabs, the Home-page Watch Overview carousel, the full Services page and footer links while preserving the original service-page layout. Individual services do not become network nodes; the network represents Zaware divisions and clients.
- Category dropdowns are loaded from saved database categories separately for Clients, Services and Insights; custom categories entered through Other remain available even after an item is deleted
- Admin account management (create and delete admin accounts)
- Change admin password
- Basic API rate limiting and hashed admin passwords

The uploaded website did not contain a public customer sign-up/login area, so this version does not invent a visitor account system. Admin accounts are managed inside the Admin Panel.

## Requirements

- Node.js 18 or newer
- VS Code
- Internet connection for the first `npm install` (to download project packages and Google Fonts / any original CDN assets)

## Run on Windows (PowerShell)

1. Extract `zaware-react-fullstack.zip` into a new folder.
2. Open that extracted `zaware-react-fullstack` folder in VS Code (not the ZIP file).
3. In VS Code, choose **Terminal → New Terminal**.
4. Install packages:

   ```powershell
   npm.cmd install
   ```

5. Start the website and backend together (the API uses port 5001 by default so it does not collide with another app already using port 5000):

   ```powershell
   npm.cmd run dev
   ```

6. Open the exact **Local** address printed by Vite in the terminal (http://localhost:5174 (this project uses a dedicated strict port). The API runs on port 5002.).
7. Open the Admin Panel by adding `/admin` to that same address.

Keep the terminal open while using the website. Press `Ctrl + C` in that terminal to stop the servers.

If PowerShell shows an `npm.ps1` execution-policy error, use `npm.cmd` exactly as written above. You do not need to change PowerShell security settings.

## First admin login

For a fresh database, the default local login is:

- Username: `admin`
- Password: `ChangeMe123!`

After logging in, open **Settings** and change the password. Under **Admin users**, you can create additional admin accounts.

Optional: to set credentials before the first start, copy `.env.example` to `.env` and edit it. In PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

For local development, the example file uses `NODE_ENV=development` and the default local admin credentials. For production, change `NODE_ENV=production`, set a unique `JWT_SECRET` of at least 32 characters and a strong `ADMIN_PASSWORD`. If the database already contains an admin account, changing `ADMIN_PASSWORD` in `.env` will not overwrite that existing account; use the Admin Panel's password settings instead.

## Admin Panel sections

- **Overview:** counts for enquiries, clients, services, insights and pages
- **Enquiries:** read messages from the Contact form, change their status, or delete them
- **Pages / Content:** edit the HTML content of the original pages; make a backup before large edits
- **Clients / Services / Insights:** each type is stored separately and appears only in its matching website sections. Client entries update the client grids, shared Home/About network, network dropdown, footer and client count. Service entries update the home cards, division tabs, Home-page Watch Overview carousel, full Services page and footer. Adding a service does not add a node to the client network. Category dropdowns show only categories already saved for that content type; choose **Other** to add a new category, which remains saved for next time.
- **Admin users:** add or remove admin accounts
- **Settings:** change your own password

## Database and backup

The database is created at `server/data/zaware.sqlite` by default. Set `DATA_DIR` to a persistent writable directory on your host if needed. It stores page content, enquiries, managed cards and admin accounts. Do not delete this file if you want to keep your changes. To back it up, stop the server and copy the SQLite file (and its `-wal` / `-shm` companions if present) to a safe location.

The untouched uploaded website files remain in `legacy/`. The public site now renders managed client and service records from the database in all matching sections. On startup, the seed process also checks Clients, Services and Insights independently and fills any completely missing starter collection; it does not overwrite existing records or edited page content. The original files in `legacy/` remain as a source backup and should not be deleted.

## Production deployment notes

- This ZIP is a local development build; it is not deployed automatically.
- The SQLite database needs persistent disk storage. Deploy the Express server to a host that supports a persistent disk. Do not deploy this SQLite setup as a serverless-only Vercel function with temporary filesystem storage.
- Configure `NODE_ENV=production`, a cryptographically random `JWT_SECRET` of at least 32 characters, `ADMIN_USERNAME`, and a strong `ADMIN_PASSWORD` before first production startup. Production startup intentionally refuses a missing or weak JWT secret. Set `DATA_DIR` to persistent disk storage. Never use the default local password or example JWT secret on a public server.
- Contact submissions are stored in the database and shown in Admin → Enquiries. Automatic email notifications are not configured yet; an SMTP or email-provider integration would be a separate deployment step.
- Test all pages and contact submission on the chosen production host before pointing the live domain to it.

## Checks

Run `npm test` for the included project-integrity checks, then `npm run build` to compile the frontend. The checks cover category persistence, independent content collections, and the website rendering targets. The checks do not replace a live deployment smoke test; after deployment, verify login, add/edit/publish/delete for each content type, page saves, and contact-form submission against the production database.

## Useful commands

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd start
```
