// mailer.js
const nodemailer = require("nodemailer");

let transporter;
if (
  process.env.EMAIL_SERVICE &&
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASS
) {
  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
} else {
  // fallback: use console simulation
  transporter = null;
  console.warn(
    "Email service not fully configured. Emails will be logged to console."
  );
}

async function sendMail({ to, subject, text, html }) {
  if (!transporter) {
    console.log("=== simulated-email ===");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log("Text:", text);
    console.log("=======================");
    return;
  }
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    text,
    html,
  };
  return transporter.sendMail(mailOptions);
}

module.exports = sendMail;
