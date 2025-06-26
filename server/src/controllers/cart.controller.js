import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";
import tryCatch from "../utils/tryCatch.js";
import AppError from "../utils/appError.js";
import logger from "../utils/logger.js";

export const getCart = tryCatch(async (req, res) => {
  const cart = await Cart.findOne({ customer: req.customer._id }).populate(
    "items.product"
  );

  if (!cart) {
    logger.info(`Cart not found for customer: ${req.customer._id}`);
    return res.status(200).json({ cart: { items: [] } });
  }
  console.log('====================================');
  console.log(cart);
  console.log('====================================');
  logger.info(`Cart fetched for customer: ${req.customer._id}`);
  
  res.status(200).json({ cart });
});
// function variantsEqual(a, b) {
//   if (a == null && b == null) return true; // Treat null and undefined as equal
//   if (a == null || b == null) return false;
//   return JSON.stringify(a) === JSON.stringify(b);
// }


// export const addToCart = tryCatch(async (req, res, next) => {
//   if (!req.customer?._id) {
//     return next(new AppError("Authentication required: No customer ID found", 401));
//   }
//   logger.info(`Processing addToCart for customer: ${req.customer._id}`);

//   const { productId, quantity, variant } = req.body;

//   if (!Number.isFinite(quantity) || quantity <= 0) {
//     logger.error(`Invalid quantity received: ${quantity}`);
//     return next(new AppError("Quantity must be a positive number", 400));
//   }
//   logger.info(`Received payload: ${JSON.stringify(req.body, null, 2)}`);

//   // === CHANGE START: Validate product existence ===
//   const product = await Product.findById(productId);
//   if (!product) {
//     logger.error(`Product not found: ${productId}`);
//     return next(new AppError("Product not found", 404));
//   }
//   // === CHANGE END ===

//   let cart = await Cart.findOne({ customer: req.customer._id });

//   if (!cart) {
//     cart = new Cart({
//       customer: req.customer._id,
//       items: [{ product: productId, quantity, variant: variant || null }],
//     });
//   } else {
//     const itemIndex = cart.items.findIndex(
//       (item) =>
//         item.product.toString() === productId &&
//       variantsEqual(item.variant, variant)

//     );
//     logger.info("hello jarrar cart: ",itemIndex)
//     if (itemIndex > -1) {
//       cart.items[itemIndex].quantity += quantity;
//     } else {
//       cart.items.push({ product: productId, quantity, variant: variant || null });
//     }
//   }

//   logger.info(`Cart before save: ${JSON.stringify(cart.items, null, 2)}`);
//   // === CHANGE START: Ensure population and log populated cart ===
//   await cart.populate({ path: "items.product", select: "name price images" });
//   logger.info(`Populated cart: ${JSON.stringify(cart.items, null, 2)}`);
//   // === CHANGE END ===
//   await cart.save();
//   logger.info(`Product added to cart for customer: ${req.customer._id}`);
//   res.status(200).json({ message: "Added to cart", cart });
// });

export const addToCart = tryCatch(async (req, res, next) => {
  if (!req.customer?._id) {
    return next(new AppError("Authentication required: No customer ID found", 401));
  }
  logger.info(`Processing addToCart for customer: ${req.customer._id}`);

  const { productId, quantity } = req.body;

  if (!Number.isFinite(quantity) || quantity <= 0) {
    logger.error(`Invalid quantity received: ${quantity}`);
    return next(new AppError("Quantity must be a positive number", 400));
  }
  logger.info(`Received payload: ${JSON.stringify(req.body, null, 2)}`);

  // Validate product existence
  const product = await Product.findById(productId);
  if (!product) {
    logger.error(`Product not found: ${productId}`);
    return next(new AppError("Product not found", 404));
  }

  let cart = await Cart.findOne({ customer: req.customer._id });

  if (!cart) {
    cart = new Cart({
      customer: req.customer._id,
      items: [{ product: productId, quantity }],
    });
  } else {
    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }
  }

  logger.info(`Cart before save: ${JSON.stringify(cart.items, null, 2)}`);
  await cart.populate({ path: "items.product", select: "name price images" });
  logger.info(`Populated cart: ${JSON.stringify(cart.items, null, 2)}`);
  await cart.save();
  logger.info(`Product added to cart for customer: ${req.customer._id}`);
  res.status(200).json({ message: "Added to cart", cart });
});

export const updateCartItem = tryCatch(async (req, res) => {
  const { productId, quantity, variant } = req.body;

  const cart = await Cart.findOne({ customer: req.customer._id });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  const item = cart.items.find(
    (item) =>
      item.product.toString() === productId
      // &&
      // JSON.stringify(item.variant) === JSON.stringify(variant)
  );

  if (!item) return res.status(404).json({ message: "Item not in cart" });

  item.quantity = quantity;
  await cart.save();
await cart.populate({ path: "items.product", select: "name price images" });

  logger.info(`Cart item updated for customer: ${req.customer._id}`);
  res.status(200).json({ message: "Cart item updated", cart });
});

export const removeFromCart = tryCatch(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ customer: req.customer._id });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );
  await cart.save();

  logger.info(`Item removed from cart for customer: ${req.customer._id}`);
  res.status(200).json({ message: "Item removed", cart });
});

export const clearCart = tryCatch(async (req, res) => {
  await Cart.findOneAndDelete({ customer: req.customer._id });
  logger.info(`Cart cleared for customer: ${req.customer._id}`);
  res.status(200).json({ message: "Cart cleared" });
});
