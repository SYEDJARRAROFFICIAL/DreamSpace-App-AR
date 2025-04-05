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

  logger.info(`Cart fetched for customer: ${req.customer._id}`);
  res.status(200).json({ cart });
});

export const addToCart = tryCatch(async (req, res, next) => {
  const { productId, quantity, variant } = req.body;

  const product = await Product.findById(productId);
  if (!product) return next(new AppError("Product not found", 404));

  let cart = await Cart.findOne({ customer: req.customer._id });

  if (!cart) {
    cart = new Cart({
      customer: req.customer._id,
      items: [{ product: productId, quantity, variant }],
    });
  } else {
    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant) === JSON.stringify(variant)
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity, variant });
    }
  }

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
      item.product.toString() === productId &&
      JSON.stringify(item.variant) === JSON.stringify(variant)
  );

  if (!item) return res.status(404).json({ message: "Item not in cart" });

  item.quantity = quantity;
  await cart.save();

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
