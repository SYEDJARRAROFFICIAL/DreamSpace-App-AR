import nodemailer from "nodemailer";

const sendEmail = async (to, subject, text, html = null) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.MAILTRAP_USERNAME,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });

  const mailOptions = {
    from: `"DreamSpace" <${process.env.EMAIL}>`,
    to,
    subject,
    text,
  };

  // Add HTML if provided
  if (html) {
    mailOptions.html = html;
  }

  await transporter.sendMail(mailOptions);
};

export default sendEmail;
