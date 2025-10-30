const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send email function
exports.sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Smart Library <noreply@smartlibrary.com>',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Email templates
exports.emailTemplates = {
  // Welcome email
  welcome: (name) => ({
    subject: 'Welcome to Smart Library!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3B82F6;">Welcome to Smart Library! 📚</h2>
        <p>Hi ${name},</p>
        <p>Thank you for joining Smart Library. You can now browse and borrow books from our extensive collection.</p>
        <p>Happy reading!</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">Smart Library Management System</p>
      </div>
    `
  }),

  // Email verification
  emailVerification: (name, verificationLink) => ({
    subject: 'Verify Your Email - Smart Library',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3B82F6;">Verify Your Email Address 📧</h2>
        <p>Hi ${name},</p>
        <p>Please click the button below to verify your email address:</p>
        <a href="${verificationLink}" style="display: inline-block; background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Verify Email</a>
        <p>Or copy and paste this link in your browser:</p>
        <p style="color: #6b7280; word-break: break-all;">${verificationLink}</p>
        <p>This link will expire in 24 hours.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">If you didn't create an account, please ignore this email.</p>
      </div>
    `
  }),

  // Password reset
  passwordReset: (name, resetLink) => ({
    subject: 'Reset Your Password - Smart Library',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3B82F6;">Reset Your Password 🔐</h2>
        <p>Hi ${name},</p>
        <p>You requested to reset your password. Click the button below to proceed:</p>
        <a href="${resetLink}" style="display: inline-block; background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Reset Password</a>
        <p>Or copy and paste this link in your browser:</p>
        <p style="color: #6b7280; word-break: break-all;">${resetLink}</p>
        <p>This link will expire in 1 hour.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">If you didn't request this, please ignore this email.</p>
      </div>
    `
  }),

  // Borrow confirmation
  borrowConfirmation: (name, bookTitle, dueDate) => ({
    subject: 'Book Borrowed Successfully - Smart Library',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10B981;">Book Borrowed Successfully! 📖</h2>
        <p>Hi ${name},</p>
        <p>You have successfully borrowed:</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <strong>${bookTitle}</strong>
        </div>
        <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <p>Please return the book on or before the due date to avoid late fees.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">Smart Library Management System</p>
      </div>
    `
  }),

  // Due date reminder
  dueReminder: (name, bookTitle, dueDate, daysLeft) => ({
    subject: `Reminder: Book Due in ${daysLeft} Days - Smart Library`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #F59E0B;">Book Due Soon! ⏰</h2>
        <p>Hi ${name},</p>
        <p>This is a friendly reminder that the following book is due in <strong>${daysLeft} days</strong>:</p>
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <strong>${bookTitle}</strong>
        </div>
        <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <p>Please return the book on time to avoid late fees.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">Smart Library Management System</p>
      </div>
    `
  }),

  // Overdue notice
  overdueNotice: (name, bookTitle, daysLate) => ({
    subject: `Overdue Book Notice - Smart Library`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #EF4444;">Book Overdue! ⚠️</h2>
        <p>Hi ${name},</p>
        <p>The following book is now <strong>${daysLate} days overdue</strong>:</p>
        <div style="background-color: #fee2e2; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <strong>${bookTitle}</strong>
        </div>
        <p>Please return the book as soon as possible to avoid additional late fees.</p>
        <p>If you have any questions, please contact the library.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">Smart Library Management System</p>
      </div>
    `
  }),

  // Return confirmation
  returnConfirmation: (name, bookTitle) => ({
    subject: 'Book Returned Successfully - Smart Library',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10B981;">Book Returned Successfully! ✅</h2>
        <p>Hi ${name},</p>
        <p>Thank you for returning:</p>
        <div style="background-color: #d1fae5; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <strong>${bookTitle}</strong>
        </div>
        <p>We hope you enjoyed reading it!</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px;">Smart Library Management System</p>
      </div>
    `
  })
};

