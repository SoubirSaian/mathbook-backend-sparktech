import express from "express";
import { forgetPassword, forgetPasswordCheckOtp, loginUser, registerUser, resetPassword, verifyEmailCheckOtp, verifyEmailSendOtp } from "./auth.controller.js";


const authRouter = express.Router();



authRouter.post("/register",  registerUser);
authRouter.post("/login", loginUser);
authRouter.post("/verify-email", verifyEmailSendOtp);
authRouter.patch("/verify-email-check-otp", verifyEmailCheckOtp);
authRouter.post("/forget-password", forgetPassword);
authRouter.patch("/forget-password-check-otp", forgetPasswordCheckOtp);
authRouter.patch("/reset-password", resetPassword);

export default authRouter;