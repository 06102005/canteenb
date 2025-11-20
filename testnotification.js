import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import twilio from 'twilio';

dotenv.config();

// 1️⃣ EMAIL TEST
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const mailOptions = {
  from: process.env.EMAIL_USER,
  to: process.env.EMAIL_USER, // send test email to yourself
  subject: 'Test Email from Canteen Project',
  text: 'If you received this, your email setup is working ✅',
};

transporter.sendMail(mailOptions, (error, info) => {
  if (error) {
    console.log('❌ Email Error:', error.message);
  } else {
    console.log('✅ Email Sent:', info.response);
  }
});

// 2️⃣ SMS TEST
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

client.messages
  .create({
    body: 'Hello! Your Canteen Project SMS test was successful ✅',
    from: process.env.TWILIO_PHONE_NUMBER,
    to: '+91xxxxxxxxxx', // 👈 replace with your verified phone number
  })
  .then(message => console.log('✅ SMS Sent, SID:', message.sid))
  .catch(err => console.log('❌ SMS Error:', err.message));
