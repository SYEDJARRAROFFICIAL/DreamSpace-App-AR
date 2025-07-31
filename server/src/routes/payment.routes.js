import express from "express";
import { createPaymentIntent, sendSuccessEmailTest } from "../controllers/payment.controller.js";
const router = express.Router();

router.post("/create-intent", createPaymentIntent);
router.post("/send-success-email", sendSuccessEmailTest);

export default router;