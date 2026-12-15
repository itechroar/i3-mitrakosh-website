const nodemailer = require('nodemailer');
let tx = null;
function configured() { return !!process.env.SMTP_HOST; }
function transport() {
  if (!configured()) return null;
  if (!tx) {
    const port = Number(process.env.SMTP_PORT || 587);
    tx = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      ignoreTLS: process.env.SMTP_IGNORE_TLS === '1', // only for local testing
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    });
  }
  return tx;
}
const from = () => process.env.SMTP_FROM || process.env.SMTP_USER || 'website@localhost';
async function notify(to, sub) {
  const t = transport();
  if (!t || !to) return;
  const lines = Object.entries(sub.fields).map(([k, v]) => `${k}: ${v}`);
  await t.sendMail({ from: from(), to, replyTo: sub.email || undefined, subject: `New ${sub.kind} request from the website`, text: lines.join('\n') });
}
async function sendTest(to) {
  const t = transport();
  if (!t) throw new Error('Email sending is not set up. Add the SMTP lines to the .env file and restart.');
  await t.verify();
  await t.sendMail({ from: from(), to, subject: 'Test email from your website admin', text: 'This is a test. If you can read it, new request alerts will reach this address.' });
}
async function sendFile(to, subject, text, att) {
  const t = transport();
  if (!t) throw new Error('Email sending is not set up.');
  await t.sendMail({ from: from(), to, subject, text, attachments: att ? [att] : [] });
}
async function sendOffer(to, subject, text, html, replyTo) {
  const t = transport();
  if (!t) throw new Error('Email sending is not set up on the server.');
  await t.sendMail({ from: from(), to, replyTo: replyTo || undefined, subject, text, html });
}
async function check() { const t = transport(); if (!t) return 'not configured'; await t.verify(); return 'ok'; }
module.exports = { sendOffer, sendFile, notify, sendTest, check, configured };
