
import tryCatch from "../utils/tryCatch.js";
import nodemailer from "nodemailer";
import AppError from "../utils/appError.js";
import { contactUS as contactTemplate } from "../mails/emailTemplates.js";

export const contactUS = tryCatch(async (req, res, next) => {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
        return next(new AppError("All fields are required", 400));
    }

    // Check if EMAIL environment variable exists
    if (!process.env.EMAIL) {
        return next(new AppError("Email configuration is missing. Please contact administrator.", 500));
    }

    // Create email template with user data
    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
    });

    const htmlContent = contactTemplate
        .replace(/{{name}}/g, name)
        .replace(/{{email}}/g, email)
        .replace(/{{subject}}/g, subject)
        .replace(/{{message}}/g, message)
        .replace(/{{timestamp}}/g, currentDate);

    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user: process.env.MAILTRAP_USERNAME,
            pass: process.env.MAILTRAP_PASSWORD,
        },
    });

    await transporter.sendMail({
        from: process.env.MAILTRAP_USERNAME,
        to: process.env.EMAIL,
        subject: `🌟 New Contact Form Submission: ${subject}`,
        html: htmlContent,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
        replyTo: email,
    });

    res.status(200).json({
        status: "success",
        message: "Your message has been received. We will get back to you soon.",
    });
});