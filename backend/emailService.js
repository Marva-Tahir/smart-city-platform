const nodemailer = require('nodemailer');

// Create email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Send email
const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Lahore Smart City Platform" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: html,
    });

    console.log(`📧 ✅ Email sent to ${to}`);
    console.log(`📧 Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return { success: false, error: error.message };
  }
};

// Generate rating email template
const generateRatingEmail = (name, complaintId, category, location) => {
  const ratingLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/citizen/rate/${complaintId}`;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e293b; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 20px; }
        .stars { font-size: 24px; margin: 10px 0; }
        .complaint-details { background: #e2e8f0; padding: 15px; border-radius: 8px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⭐ Rate Your Experience</h1>
        </div>
        <div class="content">
          <h2>Dear ${name},</h2>
          <p>Your complaint has been <strong>resolved</strong>! We value your feedback and would love to know about your experience.</p>
          
          <div class="complaint-details">
            <p><strong>📋 Complaint:</strong> ${category}</p>
            <p><strong>📍 Location:</strong> ${location}</p>
            <p><strong>✅ Status:</strong> Resolved</p>
          </div>
          
          <p>How satisfied are you with the resolution?</p>
          <div class="stars">⭐ ⭐ ⭐ ⭐ ⭐</div>
          
          <p style="text-align: center;">
            <a href="${ratingLink}" class="button" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0;">
              📝 Rate Your Experience
            </a>
          </p>
          
          <p style="font-size: 14px; color: #64748b;">
            Or copy this link: ${ratingLink}
          </p>
          
          <p style="font-size: 14px; color: #64748b;">
            Your feedback helps us improve city services for everyone in Lahore! 🇵🇰
          </p>
        </div>
        <div class="footer">
          <p>Lahore Smart City Platform · © 2024 All Rights Reserved</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = {
  sendEmail,
  generateRatingEmail,
};