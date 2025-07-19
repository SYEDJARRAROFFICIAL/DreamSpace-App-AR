// src/models/wishlist.model.js
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: [true, "Product ID is required."],
  },
  name: {
    type: String,
    required: [true, "Product name is required."],
  },
  price: {
    type: Number,
    required: false,
  },
  imageUrl: {
    type: String,
    required: false,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

const wishlistItemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming your User model is named 'User'
    required: [true, "User ID is required for a wishlist item."],
    index: true,
  },
  product: {
    type: productSchema,
    required: true,
  }
});

// Compound index for unique product per user in wishlist
wishlistItemSchema.index({ userId: 1, 'product.productId': 1 }, { unique: true });

const WishlistItem = mongoose.model('WishlistItem', wishlistItemSchema);

// Use ES Module export
export default WishlistItem;
