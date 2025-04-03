import express from "express";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from "../controllers/product.controller.js";
import { validateProduct } from "../middlewares/validator.js";
import { protect } from "../middlewares/auth.middleware.js";
import { productRateLimiter } from "../middlewares/rateLimiter.js";
import upload from "../middlewares/uploadMiddleware.js"; // Assuming you have an upload middleware

const router = express.Router();

router.post(
  "/",
  protect,
  productRateLimiter,
  upload.array("images"),
  validateProduct,
  createProduct
);
router.put(
  "/:id",
  protect,
  productRateLimiter,
  upload.array("images"),
  validateProduct,
  updateProduct
);
router.delete("/:id", protect, productRateLimiter, deleteProduct);

router.get("/", productRateLimiter, getAllProducts);
router.get("/:id", productRateLimiter, getProductById);

export default router;
