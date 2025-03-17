import express from "express";
import {
  login,
  logout,
  refreshToken,
  resendOTP,
  signup,
  verifyOTP,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/login", login);

router.post("/signup", signup);

router.post("/logout", logout);

router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);

router.post("/refresh-token", refreshToken);

export default router;
