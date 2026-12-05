# Dhaka School of Environment

A responsive website for Dhaka School of Environment (DSE), featuring its environmental education, training, research and community-awareness programmes in Bangladesh.

## Features

- Responsive homepage, About, Programmes, Gallery and Contact pages
- Dedicated programme pages for:
  - Environmental Sustainability Training
  - Applied GIS Training
  - Climate & Environment Awareness
  - Coastal Agri-Environment Research
- Photo gallery with a keyboard-friendly image viewer
- Contact form with server-side validation, rate limiting and email delivery
- Clean page URLs, canonical links and social-sharing metadata
- `WebSite` and `EducationalOrganization` structured data
- XML sitemap and `robots.txt`
- Express security headers and configurable proxy trust

## Built With

- Node.js 18 or newer
- Express
- HTML, CSS and browser JavaScript
- Nodemailer for contact-form email delivery

## Getting Started

Install dependencies:

```bash
npm ci
```

For contact-form email delivery, configure `EMAIL_USER` and `EMAIL_PASS` as environment variables. For local development, create a `.env` file in the project root and add your mailbox credentials:

```env
EMAIL_USER=your-mailbox@example.com
EMAIL_PASS=your-mailbox-password
```

The local `.env` file is ignored by Git. Never commit real credentials.

Start the website:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). Run the project's syntax checks with:

```bash
npm run check
```

## Main Routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/about-us` | About DSE |
| `/programmes` | All programmes |
| `/environment-sustainability` | Environmental Sustainability Training |
| `/applied-gis` | Applied GIS Training |
| `/climate-awareness` | Climate & Environment Awareness |
| `/coastal-research` | Coastal Agri-Environment Research |
| `/gallery` | Photo gallery |
| `/contact` | Contact form |

Legacy `.html` page URLs redirect to their clean URL equivalents.

## Updating the Gallery

Add approved image files to `public/gallery/photos/`, then rebuild the gallery manifest:

```bash
node scripts/build-gallery.js
```

## Deployment

The application can be deployed to a Node.js host such as cPanel with Node.js application support. Use `server.js` as the startup file and configure `EMAIL_USER` and `EMAIL_PASS` in the hosting environment. Confirm the SMTP host and port in `server.js` match the mail provider's settings.

The contact form reports success when the SMTP server accepts the message; this does not guarantee delivery to the recipient's inbox. Configure SPF/DKIM and verify email delivery with the mail provider.
