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

  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  trustedOrigins: ["http://localhost:3001"]
});
