import express from "express";
import {
  forgotPassword,
  login,
  logout,
  refreshToken,
  resendOTP,
  resetPassword,
  signup,
  verifyOTP,
  verifyResetOTP,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import {
  validateLogin,
  validateSignup,
  validateVerifyOTP,
  validateResendOTP,
  validateRefreshToken,
  validateLogout,
  validateForgotPassword,
  validateResetPassword,
} from "../middlewares/validator.js";
import { apiLimiter, authLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

router.post("/login", authLimiter, validateLogin, login);

router.post("/signup", authLimiter, validateSignup, signup);

router.post("/logout", apiLimiter, validateLogout, logout);

router.post("/verify-otp", authLimiter, validateVerifyOTP, verifyOTP);
router.post("/resend-otp", authLimiter, validateResendOTP, resendOTP);

router.post("/refresh-token", authLimiter, validateRefreshToken, refreshToken);

router.post(
  "/forgot-password",
  authLimiter,
  validateForgotPassword,
  forgotPassword
);
router.post(
  "/verify-reset-otp",
  authLimiter,
  validateVerifyOTP,
  verifyResetOTP
);
router.post(
  "/reset-password",
  authLimiter,
  validateResetPassword,
  resetPassword
);

export default router;
