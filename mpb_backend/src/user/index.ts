import { Router } from "express";
import { auth } from "./auth.config";
import jwt from "jsonwebtoken";
import { AppDataSource } from "./data-source";
import { Users } from "./entity/Users";
import { Roles } from "./entity/Roles";
import dotenv from "dotenv";

dotenv.config({path:"./src/user/.env"});

const router = Router();

// Example: GET /users
router.get("/", (req, res) => {
  res.json([{ id: "1", email: "user@example.com" }]);
});

// Example: POST /users
router.post("/login", async (req, res) => {
    const login = await auth.api.signInEmail({
        body:{
            email: req.body.email,
            password: req.body.password
        },
        asResponse: true
    });

    if(!login.ok){
        const errData = await login.json();
        res.status(login.status).json(errData);
    }

    // send OTP
    const sendOTP = await auth.api.sendVerificationOTP({
        body:{
            type: "sign-in",
            email: req.body.email,
        }
    });

    if(sendOTP.success){
        res.status(200).json({
            message: "OTP has been sent to email",
        });
    }
    else{
        res.status(401).json({
            message: "Failure during login. Please make sure the email is correct"
        });
    }


    
});

router.post("/verify-otp", async (req, res) => {
    const result = await auth.api.checkVerificationOTP({
        body:{
            email: req.body.email,
            type: "sign-in",
            otp: req.body.otp
        }
    });

    if(result.success){
        // database stuff
        const usersRepo = AppDataSource.getRepository(Users);
        const user = await usersRepo.findOne({
            where: {email: req.body.email},
            relations: ["roles"]
        });

        const userRole = user?.roles[0];

        const payload = {
            sub: user?.southAfricanId,
            role: userRole,
            iat: Math.round(Date.now() / 1000)
        };

        const userAccessToken = jwt.sign(payload, 
            process.env.ACCESS_TOKEN_SECRET!, {expiresIn: "15m"});
        const userRefreshToken = jwt.sign(payload, 
            process.env.REFRESH_TOKEN_SECRET!);

        if(user)
            user.refreshToken = userRefreshToken;

        const resObj = {
            accessToken: userAccessToken,
            refreshToken: userRefreshToken,
            role: userRole,
        }

        res.status(200).json(resObj);
    }
    else{
        res.status(401).json({
            message: "OTP was either incorrect or expired"
        })
    }

    
});

export default router;
