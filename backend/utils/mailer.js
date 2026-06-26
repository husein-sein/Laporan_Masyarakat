import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: process.env.MAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_USER, // your email
    pass: process.env.MAIL_PASS, // your password or app password
  },
});

export const sendOTP = async (email, otp) => {
  try {
    // Always log to console for development/debugging
    console.log(`\n==========================================`);
    console.log(`DEBUG OTP for ${email}: ${otp}`);
    console.log(`==========================================\n`);

    const info = await transporter.sendMail({
      from: `"Community Complaint System" <${process.env.MAIL_USER}>`,
      to: email,
      subject: 'Verification Code - Login OTP',
      text: `Your verification code is: ${otp}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">Verification Code</h2>
          <p>Hello,</p>
          <p>You are trying to log in to the <strong>Community Complaint System</strong>. Use the following code to complete your login:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4A90E2; padding: 10px 20px; border: 2px dashed #4A90E2; border-radius: 5px;">${otp}</span>
          </div>
          <p>This code will expire in 5 minutes. If you didn't request this, please ignore this email.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #888; text-align: center;">&copy; 2026 Community Complaint System. All rights reserved.</p>
        </div>
      `,
    });

    console.log('Message sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
