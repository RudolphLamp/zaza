import { Router } from "express";
import { auth } from "./auth.config";
import jwt from "jsonwebtoken";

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

    // const userData = await login.json();
    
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

    }
    else{
        
    }

    
});

export default router;
