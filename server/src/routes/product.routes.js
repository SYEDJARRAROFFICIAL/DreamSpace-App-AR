import express from "express";
import {
  createProduct,
  getAllProducts,
  getFavouriteProducts,
  getProductById,
  toggleFavourite,
} from "../controllers/product.controller.js";
import { validateProduct } from "../middlewares/validator.js";
import { protect } from "../middlewares/auth.middleware.js";
import { productRateLimiter } from "../middlewares/rateLimiter.js";
import { uploadMiddleware } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  productRateLimiter,
  uploadMiddleware,
  validateProduct,
  createProduct
);

router.get("/", productRateLimiter, getAllProducts);
router.get("/:id", productRateLimiter, getProductById);

router.post("/:id/favourite", protect, toggleFavourite);
router.get("/favourites", protect, getFavouriteProducts);

export default router;
