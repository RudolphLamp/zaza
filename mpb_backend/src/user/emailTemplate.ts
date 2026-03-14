interface EmailTemplateProps {
  firstName: string;
  otp: string;
  purpose: 'login' | 'registration';
  year?: number;
}

export const generateEmailHTML = ({ firstName, otp, purpose, year = new Date().getFullYear() }: EmailTemplateProps): string => {
  const title = purpose === 'login' ? 'Login Verification' : 'Welcome! Verify Your Email';
  const message = purpose === 'login' 
    ? 'Please verify your login by entering the one time pin provided below:'
    : 'Thank you for registering! Please verify your email by entering the one time pin provided below:';

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          background-color: #f4f4f7;
          color: #2d3748;
        }
        
        .container {
          max-width: 600px;
          margin: 20px auto;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }
        
        .header {
          background: rgba(255, 255, 255, 0.1);
          padding: 30px 20px;
          text-align: center;
          border-bottom: 2px solid rgba(255, 255, 255, 0.2);
        }
        
        .header h1 {
          color: #ffffff;
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 8px;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
        }
        
        .header p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 18px;
        }
        
        .content {
          background: #ffffff;
          padding: 40px 30px;
          border-radius: 16px 16px 0 0;
        }
        
        .greeting {
          font-size: 20px;
          font-weight: 500;
          color: #2d3748;
          margin-bottom: 20px;
        }
        
        .greeting span {
          color: #667eea;
          font-weight: 600;
        }
        
        .message {
          font-size: 16px;
          color: #4a5568;
          margin-bottom: 30px;
          line-height: 1.8;
        }
        
        .otp-container {
          background: linear-gradient(135deg, #f6f9fc 0%, #f1f5f9 100%);
          border: 2px dashed #667eea;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          margin: 30px 0;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .otp-label {
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #718096;
          margin-bottom: 10px;
        }
        
        .otp-code {
          font-family: 'Courier New', monospace;
          font-size: 48px;
          font-weight: 700;
          color: #667eea;
          letter-spacing: 8px;
          text-shadow: 2px 2px 4px rgba(102, 126, 234, 0.2);
        }
        
        .expiry {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px 20px;
          margin: 25px 0;
          border-radius: 8px;
        }
        
        .expiry p {
          color: #856404;
          font-size: 15px;
          margin: 0;
        }
        
        .expiry strong {
          color: #856404;
          font-weight: 600;
        }
        
        .warning {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          margin: 25px 0;
        }
        
        .warning p {
          color: #6c757d;
          font-size: 14px;
          margin: 0;
        }
        
        .button {
          display: inline-block;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #ffffff;
          text-decoration: none;
          padding: 14px 32px;
          border-radius: 50px;
          font-weight: 600;
          font-size: 16px;
          margin: 20px 0;
          box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 8px rgba(102, 126, 234, 0.5);
        }
        
        .footer {
          background: #f8fafc;
          padding: 30px;
          text-align: center;
          border-top: 1px solid #e2e8f0;
        }
        
        .footer p {
          color: #718096;
          font-size: 14px;
          margin: 5px 0;
        }
        
        .footer-links {
          margin: 15px 0;
        }
        
        .footer-links a {
          color: #667eea;
          text-decoration: none;
          font-size: 13px;
          margin: 0 10px;
        }
        
        .footer-links a:hover {
          text-decoration: underline;
        }
        
        .social-links {
          margin: 20px 0;
        }
        
        .social-links a {
          display: inline-block;
          margin: 0 8px;
          opacity: 0.7;
          transition: opacity 0.2s;
        }
        
        .social-links a:hover {
          opacity: 1;
        }
        
        .social-icon {
          width: 32px;
          height: 32px;
          background: #e2e8f0;
          border-radius: 50%;
          display: inline-block;
        }
        
        hr {
          border: none;
          border-top: 1px solid #e2e8f0;
          margin: 20px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 ${title}</h1>
          <p>Your security is our priority</p>
        </div>
        
        <div class="content">
          <div class="greeting">
            Hello <span>${firstName}</span> 👋
          </div>
          
          <div class="message">
            ${message}
          </div>
          
          <div class="otp-container">
            <div class="otp-label">Verification Code</div>
            <div class="otp-code">${otp}</div>
          </div>
          
          <div class="expiry">
            <p>⏰ <strong>This code will expire in 5 minutes</strong></p>
            <p style="margin-top: 8px; font-size: 13px;">For your security, please complete verification before the code expires.</p>
          </div>
          
          <div class="warning">
            <p>⚠️ <strong>Didn't request this?</strong> If you didn't attempt to ${purpose === 'login' ? 'log in' : 'register'}, please ignore this email or contact our support team if you're concerned about your account security.</p>
          </div>
          
          <center>
            <a href="#" class="button">Verify Now</a>
          </center>
        </div>
        
        <div class="footer">
          <div class="footer-links">
            <a href="#">Help Center</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
          
          <hr>
          
          <p style="margin-top: 15px;">© ${year} Your User-App Team. All rights reserved.</p>
          <p style="font-size: 12px; color: #a0aec0;">This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const generateEmailText = ({ firstName, otp, purpose }: EmailTemplateProps): string => {
  const title = purpose === 'login' ? 'Login Verification' : 'Welcome! Verify Your Email';
  const message = purpose === 'login'
    ? 'Please verify your login by entering the one time pin below:'
    : 'Thank you for registering! Please verify your email by entering the one time pin below:';

  return `
==========================================
🔐 ${title}
==========================================

Hello ${firstName},

${message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        Your Verification Code: ${otp}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⏰ This code will expire in 5 minutes.

⚠️ If you didn't request this, please ignore this email.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
© ${new Date().getFullYear()} Your User-App Team
This is an automated message, please do not reply.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `;
};


// import { generateEmailHTML, generateEmailText } from './emailTemplate';

//  In your requestOtp function, replace the email sending section with:

// Send email with OTP using template
// await sendEmail({
//   to: email,
//   subject: purpose === 'login' ? 'Login Verification' : 'Welcome! Verify Your Email',
//   html: generateEmailHTML({ 
//     firstName: user.first_name, 
//     otp, 
//     purpose: 'login' // or 'registration' for registration flow
//   }),
//   text: generateEmailText({ 
//     firstName: user.first_name, 
//     otp, 
//     purpose: 'login' 
//   }),
// });

// In your register function, after successful user creation:
// try {
//   Generate OTP (6 digits)
//   const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
//   Hash the OTP before storing
//   const otpHash = await bcrypt.hash(otp, 10);
  
//   const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

//   Store OTP in database
//   await prisma.authOtp.create({
//     data: {
//       south_african_id: southAfricanId,
//       otp_hash: otpHash,
//       purpose: "REGISTRATION", // You might want to add this to your enum
//       expires_at: expiresAt,
//       is_used: false,
//     },
//   });

//   Send welcome email with OTP using template
//   await sendEmail({
//     to: email,
//     subject: "Welcome! Verify Your Email",
//     html: generateEmailHTML({ 
//       firstName, 
//       otp, 
//       purpose: 'registration' 
//     }),
//     text: generateEmailText({ 
//       firstName, 
//       otp, 
//       purpose: 'registration' 
//     }),
//   });
  
//   console.log(`✅ Welcome email sent to ${email}`);
// } catch (otpError) {
//   console.error(`⚠️ Failed to send welcome email to ${email}:`, otpError);
//

