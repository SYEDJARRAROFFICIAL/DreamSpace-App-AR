import express from "express";
import {
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    getAddresses
} from "../controllers/address.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { get } from "mongoose";

const router = express.Router();

router.post("/", protect, addAddress);
router.get("/", protect, getAddresses);
router.put("/:id", protect, updateAddress);
router.delete("/:id", protect, deleteAddress);
router.patch("/:id/default", protect, setDefaultAddress);

export default router;
