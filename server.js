import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import twilio from "twilio";
import cors from "cors";
import fs from "fs";

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 5000;

// Twilio Setup
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Setup Email Transporter (create once, reuse everywhere)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ✅ 1️⃣ Endpoint to place a new order
app.post("/api/order", async (req, res) => {
  try {
    const { email, phone, cart, total } = req.body;

    // Save order in local file
    const newOrder = {
      id: Date.now(),
      email,
      phone,
      items: cart,
      total,
      time: new Date().toLocaleString(),
    };

    const ordersFile = "./orders.json";
    const orders = fs.existsSync(ordersFile)
      ? JSON.parse(fs.readFileSync(ordersFile))
      : [];
    orders.push(newOrder);
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));

    // Send Email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Canteen Order Confirmation 🍴",
      text: `Hi! Your canteen order has been placed successfully.\n\nOrder Total: ₹${total}\nWe’ll notify you when your food is ready.`,
    });

    // Send SMS
    await client.messages.create({
      body: `✅ Order confirmed! Total: ₹${total}. We’ll notify you when it’s ready.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    res.status(200).json({ message: "Order placed successfully! Email and SMS sent." });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ message: "Failed to place order." });
  }
});

// ✅ 2️⃣ Endpoint for admin to mark order as ready
app.post("/api/order-ready", async (req, res) => {
  try {
    const { email, phone } = req.body;

    // Send Email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your Canteen Order is Ready 🍱",
      text: `Good news! 🎉 Your canteen order is now ready for pickup. Enjoy your meal!`,
    });

    // Send SMS
    await client.messages.create({
      body: `🍱 Your canteen order is now ready for pickup!`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    res.status(200).json({ message: "Ready notification sent successfully!" });
  } catch (error) {
    console.error("Error sending ready notification:", error);
    res.status(500).json({ message: "Failed to send ready notification." });
  }
});

app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

