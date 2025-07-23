import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { contactUS } from "../controllers/contact.controller.js";


const router = express.Router();

router.post("/", protect, contactUS);

export default router;