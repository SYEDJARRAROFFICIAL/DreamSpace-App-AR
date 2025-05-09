
import WishlistItem from '../models/wishlist.model.js'; // Correct: Default import for WishlistItem


const getUserId = (req) => {
  // Ensure req.user and req.user.id exist, typically populated by authentication middleware
  if (!req.user || !req.user.id) {
    const err = new Error('User not authenticated. Access denied.');
    err.statusCode = 401; // Unauthorized
    throw err;
  }
  return req.user.id;
};

// Helper to format wishlist item for response, ensuring product details are correctly mapped
const formatWishlistItemResponse = (wishlistItem) => {
  if (!wishlistItem || !wishlistItem.product) {
    // Log this occurrence if it's unexpected
    console.warn("Attempted to format a wishlist item without a product:", wishlistItem);
    return null;
  }
  return {
    _id: wishlistItem._id, // MongoDB's document ID for the WishlistItem itself
    userId: wishlistItem.userId,
    // Product details from the embedded document
    id: wishlistItem.product.productId, // Frontend's product ID
    name: wishlistItem.product.name,
    price: wishlistItem.product.price,
    imageUrl: wishlistItem.product.imageUrl,
    addedAt: wishlistItem.product.addedAt, // Or wishlistItem.product.addedAt depending on schema
    // Include other product fields from wishlistItem.product as needed
  };
};
// --- End Helper Functions ---


// Get all wishlist items for the authenticated user
export const getWishlist = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const items = await WishlistItem.find({ userId: userId }).sort({ 'product.addedAt': -1 });
    const formattedItems = items.map(formatWishlistItemResponse).filter(item => item !== null);
    res.status(200).json(formattedItems);
  } catch (error) {
    console.error("Error fetching wishlist:", error.message, error.stack);
    // Pass the error to the global error handler if you have one, or send response directly
    // next(error); // If using a global error handler that expects 'next'
    res.status(error.statusCode || 500).json({ message: error.message || "Failed to fetch wishlist" });
  }
};

// Add an item to the wishlist for the authenticated user
export const addToWishlist = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const productPayload = req.body.product;

    if (!productPayload || typeof productPayload.id === 'undefined') {
      return res.status(400).json({ message: "Invalid product data: 'product.id' is required." });
    }
    if (typeof productPayload.name === 'undefined') {
      return res.status(400).json({ message: "Invalid product data: 'product.name' is required." });
    }

    const existingItem = await WishlistItem.findOne({
      userId: userId,
      'product.productId': productPayload.id // Query embedded document field
    });

    if (existingItem) {
      return res.status(200).json({
        message: "Product already in wishlist",
        product: formatWishlistItemResponse(existingItem)
      });
    }

    const newWishlistItem = new WishlistItem({
      userId: userId,
      product: { // Embed the product details
        productId: productPayload.id,
        name: productPayload.name,
        price: productPayload.price,
        imageUrl: productPayload.imageUrl,
        // addedAt will be set by default in the productSchema if not provided
      }
    });

    const savedItem = await newWishlistItem.save();
    res.status(201).json({
        message: "Product added to wishlist",
        product: formatWishlistItemResponse(savedItem)
    });

  } catch (error) {
    console.error("Error adding to wishlist:", error.message, error.stack);
    if (error.code === 11000) { // MongoDB duplicate key error (for the compound unique index)
        return res.status(409).json({ message: "This product is already in your wishlist."});
    }
    // next(error);
    res.status(error.statusCode || 500).json({ message: error.message || "Failed to add product to wishlist" });
  }
};

// Remove an item from the wishlist by its product.productId for the authenticated user
export const removeFromWishlist = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { productId } = req.params; // This is the 'id' from your frontend Product type

    if (!productId) {
      return res.status(400).json({ message: "Product ID (productId) is required in params." });
    }

    const removedItem = await WishlistItem.findOneAndDelete({
      userId: userId,
      'product.productId': productId // Query embedded document field
    });

    if (removedItem) {
      res.status(200).json({
        message: "Product removed from wishlist",
        product: formatWishlistItemResponse(removedItem)
      });
    } else {
      res.status(404).json({ message: "Product not found in wishlist for this user." });
    }
  } catch (error) {
    console.error("Error removing from wishlist:", error.message, error.stack);
    // next(error);
    res.status(error.statusCode || 500).json({ message: error.message || "Failed to remove product from wishlist" });
  }
};

// Toggle an item in the wishlist for the authenticated user
export const toggleWishlist = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const productPayload = req.body.product;

    if (!productPayload || typeof productPayload.id === 'undefined') {
       return res.status(400).json({ message: "Invalid product data: 'product.id' is required." });
    }
    if (typeof productPayload.name === 'undefined') {
      return res.status(400).json({ message: "Invalid product data: 'product.name' is required." });
    }

    const existingItem = await WishlistItem.findOne({
      userId: userId,
      'product.productId': productPayload.id // Query embedded document field
    });

    if (existingItem) {
      // Product exists, so remove it
      await WishlistItem.findByIdAndDelete(existingItem._id);
      res.status(200).json({
        message: "Product removed from wishlist",
        action: "removed",
        product: formatWishlistItemResponse(existingItem)
      });
    } else {
      // Product does not exist, so add it
      const newWishlistItem = new WishlistItem({
        userId: userId,
        product: {
            productId: productPayload.id,
            name: productPayload.name,
            price: productPayload.price,
            imageUrl: productPayload.imageUrl,
        }
      });
      const savedItem = await newWishlistItem.save();
      res.status(201).json({ // 201 for created
        message: "Product added to wishlist",
        action: "added",
        product: formatWishlistItemResponse(savedItem)
      });
    }
  } catch (error) {
    console.error("Error toggling wishlist item:", error.message, error.stack);
    if (error.code === 11000) { // Duplicate key error
         return res.status(409).json({ message: "Conflict: This product is already in your wishlist."});
    }
    // next(error);
    res.status(error.statusCode || 500).json({ message: error.message || "Failed to toggle product in wishlist" });
  }
};

// Clear the entire wishlist for the authenticated user
export const clearWishlist = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const deletionResult = await WishlistItem.deleteMany({ userId: userId });
    res.status(200).json({ message: `Wishlist cleared successfully. ${deletionResult.deletedCount} items removed.` });
  } catch (error) {
    console.error("Error clearing wishlist:", error.message, error.stack);
    // next(error);
    res.status(error.statusCode || 500).json({ message: error.message || "Failed to clear wishlist" });
  }
};
