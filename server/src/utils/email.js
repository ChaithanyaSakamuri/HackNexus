const nodemailer = require('nodemailer');

/**
 * Reusable utility to send emails.
 * Gracefully falls back to console logging in development if SMTP credentials are not set.
 * @param {Object} options - { to, subject, text, html }
 */
const sendEmail = async (options) => {
  const hasSMTP = process.env.SMTP_HOST && 
                  process.env.SMTP_PORT && 
                  process.env.SMTP_USER && 
                  process.env.SMTP_PASS;

  if (!hasSMTP) {
    console.log('\n--- 📧 MOCK EMAIL DISPATCHED ---');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Content:\n${options.text || options.html}`);
    console.log('--------------------------------\n');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const mailOptions = {
      from: `HackNexus Team <${process.env.SMTP_FROM || 'no-reply@hacknexus.com'}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error(`Email dispatch to ${options.to} failed:`, err.message);
    // Silent fail in dev, do not crash main request pipeline
  }
};

module.exports = sendEmail;
