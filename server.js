'use strict';

const path = require('node:path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

dotenv.config({ quiet: true });

const app = express();
const publicDirectory = path.join(__dirname, 'public');


const port = process.env.PORT || 3000; 

const trustProxyHops = process.env.TRUST_PROXY_HOPS;

if (trustProxyHops !== undefined) {
  const parsedHops = Number(trustProxyHops);
  if (!Number.isSafeInteger(parsedHops) || parsedHops < 0) {
    throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.');
  }
  app.set('trust proxy', parsedHops);
}

app.disable('x-powered-by');
app.use((request, response, next) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use((request, response, next) => {
  if (request.hostname === 'dhakaschoolofenvironment.com') {
    return response.redirect(301, 'https://www.dhakaschoolofenvironment.com' + request.originalUrl);
  }
  next();
});
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.get('/:file.html', (request, response) => {
  const cleanRoutes = {
    'index': '/',
    'about': '/about-us',
    'programs': '/programmes'
  };
  return response.redirect(301, cleanRoutes[request.params.file] || '/' + request.params.file);
});
app.use(express.static(publicDirectory, { redirect: false }));

app.get('/health', (request, response) => {
  response.json({ status: 'ok', message: 'Backend is running' });
});

const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' }
});

const recipient = 'office.tteducationimmigration@gmail.com';
const emailUser = process.env.EMAIL_USER || '';
const emailPass = process.env.EMAIL_PASS || '';
const smtpHost = 'dhakaschoolofenvironment.com';
const smtpPort = 465;
const smtpSecure = true;
const sender = 'support@dhakaschoolofenvironment.com';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9+\s().-]{7,25}$/;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

async function handleContact(request, response) {
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const email = typeof request.body?.email === 'string' ? request.body.email.trim() : '';
  const phone = typeof request.body?.phone === 'string' ? request.body.phone.trim() : '';
  const interest = typeof request.body?.interest === 'string' ? request.body.interest.trim() : '';
  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : '';
  const website = typeof request.body?.website === 'string' ? request.body.website.trim() : '';
  const allowedInterests = new Set([
    'Environmental Sustainability Training',
    'Applied GIS Training',
    'Climate & Environment Awareness',
    'Coastal Agri-Environment Research',
    'Partnership / Other'
  ]);

  if (website !== '') {
    return response.status(400).json({ success: false, message: 'The form could not be submitted. Please try again.' });
  }
  if (!name || Array.from(name).length > 100) {
    return response.status(422).json({ success: false, message: 'Please enter your name (up to 100 characters).' });
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    return response.status(422).json({ success: false, message: 'Please enter a valid email address.' });
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (!phonePattern.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    return response.status(422).json({ success: false, message: 'Please enter a valid phone number.' });
  }
  if (!allowedInterests.has(interest)) {
    return response.status(422).json({ success: false, message: 'Please select one of the listed enquiry topics.' });
  }
  if (!message || Array.from(message).length > 5000) {
    return response.status(422).json({ success: false, message: 'Please enter a message of up to 5,000 characters.' });
  }
  if (!emailUser || !emailPass) {
    return response.status(500).json({
      success: false,
      message: 'Email credentials are missing. Set EMAIL_USER and EMAIL_PASS in .env or your hosting environment variables.'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      requireTLS: !smtpSecure,
      auth: { user: emailUser, pass: emailPass }
    });

    await transporter.sendMail({
      from: { name: 'Dhaka School of Environment', address: sender },
      to: recipient,
      replyTo: email,
      subject: 'Website enquiry: ' + interest,
      html: '<h2>New website enquiry</h2>'
        + '<p><strong>Name:</strong> ' + escapeHtml(name) + '</p>'
        + '<p><strong>Email:</strong> ' + escapeHtml(email) + '</p>'
        + '<p><strong>Phone:</strong> ' + escapeHtml(phone) + '</p>'
        + '<p><strong>Interest:</strong> ' + escapeHtml(interest) + '</p>'
        + '<p><strong>Message:</strong><br>' + escapeHtml(message).replace(/\r?\n/g, '<br>') + '</p>'
    });

    return response.status(200).json({
      success: true,
      message: 'Your enquiry was accepted by the mail server. If you do not hear back, please email ' + recipient + '.'
    });
  } catch (error) {
    console.error('Email send failed:', error.code || error.name || 'unknown error');
    return response.status(500).json({
      success: false,
      message: 'We could not send your enquiry right now. Please email ' + recipient + ' directly.'
    });
  }
}

app.post('/api/contact', contactRateLimiter, handleContact);
app.post('/api/contact-submit', contactRateLimiter, handleContact);
app.post('/contact-submit', contactRateLimiter, handleContact);

app.get('/', (request, response) => {
  response.sendFile(path.join(publicDirectory, 'index.html'));
});

app.get(/.*/, (request, response, next) => {
  const requestedPath = request.path.replace(/^\/+|\/+$/g, '');
  if (!requestedPath) return next();

  const fileRoutes = {
    'about-us': 'about',
    'programmes': 'programs'
  };
  const htmlName = fileRoutes[requestedPath] || requestedPath;
  const htmlFile = path.join(publicDirectory, htmlName + '.html');
  response.sendFile(htmlFile, error => {
    if (error) next();
  });
});

app.use((request, response) => {
  response.sendStatus(404);
});

app.listen(port, () => {
  console.log('DSE website and contact API listening on port ' + port);
});
