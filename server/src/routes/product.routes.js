import express from "express";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from "../controllers/product.controller.js";
import { validateProduct } from "../middlewares/validator";
import { protect } from "../middlewares/auth.middleware.js";
import { productRateLimiter } from "../middlewares/rateLimiter.js";

router.post("/products", productRateLimiter, validateProduct, createProduct);
router.put("/products/:id", productRateLimiter, validateProduct, updateProduct);
