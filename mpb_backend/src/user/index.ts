import { Router } from "express";
import { auth } from "./auth.config";
import jwt from "jsonwebtoken";

const router = Router();

// Example: GET /users
router.get("/", (req, res) => {
  res.json([{ id: "1", email: "user@example.com" }]);
});

// Example: POST /users
router.post("/", (req, res) => {
  const newUser = req.body;
  res.status(201).json({ message: "User created", user: newUser });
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
