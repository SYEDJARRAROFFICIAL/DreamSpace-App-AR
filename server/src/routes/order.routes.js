import express from "express";
import {
  // createOrder,
  markOrderPaid,
  markCODOrderPaid,
  getUserOrders,
  getOrderById,
  getAllOrders,
  cancelOrder,
  deleteOrder,
} from "../controllers/order.controller.js";
import { protect } from "../middlewares/auth.middleware.js"; // Uncomment and use as needed

const router = express.Router();

// Create a new order (user, after payment intent)
// router.post("/", /*protect,*/ createOrder);

// Mark order as paid (for webhook or admin)
router.patch("/mark-paid", /*admin,*/ markOrderPaid);

// Mark COD order as paid when payment is collected on delivery
router.patch("/:id/collect-cod", /*protect, admin,*/ markCODOrderPaid);

// Get all orders for logged-in user
router.get("/my", protect, getUserOrders);

// Get a single order by ID (user or admin)
router.get("/:id", protect, getOrderById);

// Get all orders (admin)
router.get("/", /*protect, admin,*/ getAllOrders);

// Cancel order (user)
router.patch("/:id/cancel", protect, cancelOrder);

// Delete order (admin)
router.delete("/:id", /*protect, admin,*/ deleteOrder);

export default router;