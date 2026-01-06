const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_ID,
    pass: process.env.MAIL_PASS
  }
});

exports.sendMail = (to, subject, html) => {
  return transporter.sendMail({
    from: `"Nova Library" <${process.env.MAIL_ID}>`,
    to,
    subject,
    html
  });
};