import express from "express";
import {
  deleteAccount,
  forgotPassword,
  googleLogin,
  login,
  logout,
  refreshToken,
  resendOTP,
  resetPassword,
  signup,
  updateProfile,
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
  validateForgotPassword,
} from "../middlewares/validator.js";
import { apiLimiter, authLimiter } from "../middlewares/rateLimiter.js";
import passport from "passport";

const router = express.Router();

router.post("/login", authLimiter, login);

router.post("/signup", authLimiter, validateSignup, signup);

router.delete("/:id", protect, deleteAccount)

router.post("/logout", apiLimiter, logout);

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
router.post("/reset-password", authLimiter, resetPassword);

router.put(
  "/update-profile",
  protect,
  updateProfile
);

router.post(
  "/google-login",
  authLimiter,
  passport.authenticate("google-id-token", { session: false }),
  googleLogin
);

export default router;
