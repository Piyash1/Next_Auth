import nodemailer from "nodemailer";

// ============================================
// NODEMAILER SMTP SETUP
// Using Gmail SMTP (free, ~500 emails/day)
// ============================================

// Create transporter with Gmail SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD, // App Password for Gmail
  },
});

export { transporter };
