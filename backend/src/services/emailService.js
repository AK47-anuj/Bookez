const nodemailer = require('nodemailer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

function getTransport() {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS || !env.SMTP_FROM) {
    throw ApiError.internal('Email delivery is not configured');
  }
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
}

async function sendVerificationEmail(email, token) {
  const url = `${env.APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  return getTransport().sendMail({ from: env.SMTP_FROM, to: email, subject: 'Verify your Barberz email', text: `Verify your email: ${url}` });
}

async function sendPasswordResetEmail(email, token) {
  const url = `${env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  return getTransport().sendMail({ from: env.SMTP_FROM, to: email, subject: 'Reset your Barberz password', text: `Reset your password: ${url}` });
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
