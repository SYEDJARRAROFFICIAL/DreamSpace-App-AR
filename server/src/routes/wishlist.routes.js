import express from "express";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  clearWishlist
} from "../controllers/wishlist.controller.js";

const router = express.Router();

router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:productId', removeFromWishlist);
router.post('/toggle', toggleWishlist);
router.delete('/', clearWishlist);

export default router;