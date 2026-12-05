DHAKA SCHOOL OF ENVIRONMENT - DEPLOYMENT

Folder layout:
- public/ contains the website pages, CSS, browser JavaScript, images, gallery data, sitemap and robots file.
- server.js and package.json are outside public/ and are not served as website files.
- scripts/ contains the gallery manifest build tool.
- source-assets/ contains the original logo file and is intentionally not public.
- .gitignore excludes node_modules and local .env files. Do not add SMTP credentials to source files.

Deploy to cPanel:
1. Use a cPanel account with Node.js application support and Node.js 18 or newer.
2. Upload this project folder as the Node.js application root. It must contain server.js and package.json.
3. Set the application URL to the website root and the startup file to server.js. The Node app serves the site from public/ and accepts form submissions at /api/contact.
4. Install dependencies with npm ci (or the cPanel Node.js application interface), then restart the app.
5. Add EMAIL_USER and EMAIL_PASS to the app's environment variables and restart. Never include mailbox credentials in a ZIP or source repository.

Mail configuration defaults:
- From address: support@dhakaschoolofenvironment.com
- Recipient: office.tteducationimmigration@gmail.com
- SMTP host: dhakaschoolofenvironment.com
- SMTP port: 465 with implicit TLS
- The SMTP host/port and sender/recipient are configured in server.js. Confirm the SMTP hostname and port in cPanel Email Accounts > Connect Devices and update server.js if the provider shows different values.
- Only EMAIL_USER and EMAIL_PASS are environment variables. EMAIL_USER should be the support mailbox; set both in the cPanel Node.js application's Environment Variables. For local testing, create a .env file beside server.js (never in public/) with those two values.
- A success response means the SMTP server accepted the message, not necessarily that it arrived in the inbox. Configure SPF/DKIM and check delivery.

Local checks:
- Run npm ci, then npm run check and npm audit.
- To run the site locally, configure email settings in the root .env file and run npm start. Open http://localhost:3000. Do not open public/index.html directly if you need to test the contact form.

Gallery updates:
- Add approved JPG, JPEG, PNG, WebP, GIF or AVIF photos to public/gallery/photos/.
- Run node scripts/build-gallery.js from the project root to update public/gallery/gallery.json.

Before publishing:
- Confirm the SMTP hostname, port and encryption mode in cPanel.
- Set the mailbox credentials as EMAIL_USER and EMAIL_PASS (or SMTP_USER and SMTP_PASS) in cPanel. Do not commit credentials.
- Verify email delivery, HTTPS, mobile layout, programme information and office contact details.
- Add approved team photos and verified social links when available.
