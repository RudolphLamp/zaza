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
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.5;
          background-color: #eef2f5;
          color: #1a2c3e;
        }
        
        .container {
          max-width: 560px;
          margin: 30px auto;
          background: #ffffff;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.02);
        }
        
        .header {
          background: #1a472a;
          padding: 32px 24px;
          text-align: center;
        }
        
        .header h1 {
          color: #ffffff;
          font-size: 28px;
          font-weight: 500;
          margin-bottom: 8px;
          letter-spacing: -0.3px;
        }
        
        .header p {
          color: rgba(255, 255, 255, 0.85);
          font-size: 16px;
          font-weight: 400;
        }
        
        .content {
          padding: 40px 32px 32px;
        }
        
        .greeting {
          font-size: 18px;
          font-weight: 500;
          color: #1a2c3e;
          margin-bottom: 20px;
        }
        
        .greeting span {
          color: #1a472a;
          font-weight: 600;
        }
        
        .message {
          font-size: 15px;
          color: #4a5b6e;
          margin-bottom: 28px;
          line-height: 1.6;
        }
        
        .otp-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 28px 24px;
          text-align: center;
          margin: 28px 0;
        }
        
        .otp-label {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #5a6e7f;
          margin-bottom: 12px;
          font-weight: 500;
        }
        
        .otp-code {
          font-family: 'SF Mono', 'Menlo', 'Monaco', 'Cascadia Code', monospace;
          font-size: 44px;
          font-weight: 600;
          color: #1a472a;
          letter-spacing: 6px;
          background: #ffffff;
          display: inline-block;
          padding: 8px 20px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
        }
        
        .expiry {
          background: #fff9e6;
          border-left: 3px solid #e6b12e;
          padding: 14px 18px;
          margin: 24px 0;
          border-radius: 8px;
        }
        
        .expiry p {
          color: #8b6b2d;
          font-size: 14px;
          margin: 0;
        }
        
        .expiry strong {
          color: #8b6b2d;
          font-weight: 600;
        }
        
        .warning {
          background: #fef6f0;
          border-radius: 12px;
          padding: 16px 20px;
          margin: 24px 0;
        }
        
        .warning p {
          color: #b45b2b;
          font-size: 13px;
          margin: 0;
          line-height: 1.5;
        }
        
        .button {
          display: inline-block;
          background: #1a472a;
          color: #ffffff;
          text-decoration: none;
          padding: 12px 28px;
          border-radius: 40px;
          font-weight: 500;
          font-size: 14px;
          margin: 12px 0 8px;
          transition: background 0.2s ease;
        }
        
        .button:hover {
          background: #0f3520;
        }
        
        .footer {
          background: #fafcfd;
          padding: 28px 32px;
          text-align: center;
          border-top: 1px solid #eef2f5;
        }
        
        .footer p {
          color: #7c8b9a;
          font-size: 12px;
          margin: 6px 0;
          line-height: 1.4;
        }
        
        .footer-links {
          margin: 12px 0 16px;
        }
        
        .footer-links a {
          color: #5a6e7f;
          text-decoration: none;
          font-size: 12px;
          margin: 0 12px;
          transition: color 0.2s ease;
        }
        
        .footer-links a:hover {
          color: #1a472a;
          text-decoration: underline;
        }
        
        hr {
          border: none;
          border-top: 1px solid #e2e8f0;
          margin: 18px 0;
        }
        
        @media only screen and (max-width: 560px) {
          .container {
            margin: 0;
            border-radius: 0;
          }
          .content {
            padding: 32px 24px;
          }
          .otp-code {
            font-size: 36px;
            letter-spacing: 4px;
            padding: 6px 16px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${title === 'Login Verification' ? '🔐 Secure Access' : '🎉 Join Us'}</h1>
          <p>Your account security matters</p>
        </div>
        
        <div class="content">
          <div class="greeting">
            Hi <span>${firstName}</span>,
          </div>
          
          <div class="message">
            ${message}
          </div>
          
          <div class="otp-card">
            <div class="otp-label">Verification Code</div>
            <div class="otp-code">${otp}</div>
          </div>
          
          <div class="expiry">
            <p>⏰ This code will expire in <strong>5 minutes</strong></p>
          </div>
          
          <div class="warning">
            <p>🔒 <strong>Security notice</strong> — If you didn't request this ${purpose === 'login' ? 'login' : 'registration'}, please ignore this email. No action is required.</p>
          </div>
          
          <div style="text-align: center;">
            <a href="#" class="button">Verify Account</a>
          </div>
        </div>
        
        <div class="footer">
          <div class="footer-links">
            <a href="#">Help Center</a>
            <a href="#">Privacy</a>
            <a href="#">Contact</a>
          </div>
          <hr>
          <p>© ${year} Municipal Portal. All rights reserved.</p>
          <p>This is an automated message — replies to this email are not monitored.</p>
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
╔══════════════════════════════════════════════════════════╗
║                    ${title.toUpperCase()}                    ║
╚══════════════════════════════════════════════════════════╝

Hello ${firstName},

${message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    Verification Code: ${otp}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⏰ This code will expire in 5 minutes.

🔒 Security Notice: If you didn't request this ${purpose === 'login' ? 'login' : 'registration'}, 
   please ignore this email. No action is required.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
© ${new Date().getFullYear()} Municipal Portal
This is an automated message — replies are not monitored.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `.trim();
};