import express from "express";
import { createPaymentIntent, sendSuccessEmailTest, createCODOrder } from "../controllers/payment.controller.js";
const router = express.Router();

router.post("/create-intent", createPaymentIntent);
router.post("/create-cod-order", createCODOrder);
router.post("/send-success-email", sendSuccessEmailTest);

export default router;