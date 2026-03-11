import { betterAuth } from "better-auth";
import { pool } from "./db";
import { emailOTP } from "better-auth/plugins";
import { sendEmail } from "./sendEmail";
import dotenv from "dotenv";

dotenv.config();


export const auth = betterAuth({
    database: pool,
    user:{
        modelName: "auth_user"
    },
    
    emailAndPassword: {
        enabled: true,
    },

    // plugins: [emailOTP({
    //     otpLength: 6,
    //     expiresIn: 300,
    //     async sendVerificationOTP({ email, otp, type }) {
    //         if(type === "sign-in"){
    //             const userResult = await pool.query(
    //               `
    //                 SELECT first_name
    //                 FROM users
    //                 WHERE email = $1
    //                 LIMIT 1
    //               `,
    //               [email]
    //             );
    //             const firstName = userResult.rows[0]?.first_name ?? "there";

    //             await sendEmail({
    //                 to: email,
    //                 subject: "Login verification",
    //                 html: `
    //                 <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    //                     <h2 style="color: #333;">Login Verification</h2>
    //                     <p>Hello ${firstName},</p>
    //                     <p>Thank you for signing up! Please verify your login by entering the one time pin provided below into the prompted page:</p>
    //                     <h3>${otp}</h3>
    //                     <p>If you didn't make this login attempt, please ignore this email.</p>
    //                     <p>This code will expire in 5 minutes.</p>
    //                     <p>Best regards,<br>Your User-App Team</p>
    //                 </div>
    //                 `,
    //                 text: `Hello ${firstName},\n\nThank you for signing up! Please verify your login by entering the one time pin provided below into the prompted page: ${otp}\n\nIf you didn't make this login attempt, please ignore this email.\n\nThis code will expire in 5 minutes.\n\nBest regards,\nYour User-App Team`,
                
    //             });
    //         }
    //     }
    // })],

  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  trustedOrigins: ["http://localhost:3001"]
});
