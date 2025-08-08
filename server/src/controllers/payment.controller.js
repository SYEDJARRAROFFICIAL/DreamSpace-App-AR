import Stripe from "stripe";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import { sendPaymentSuccessEmail } from "../services/emailService.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPaymentIntent = async (req, res) => {
  let order = null; // Track order for cleanup on failure

  try {
    const { userId, shippingData, items, currency = "pkr" } = req.body;

    // 1. Validate and fetch products from DB
    const productIds = items.map(item => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });

    if (products.length !== items.length) {
      return res.status(400).json({ error: "Some products not found." });
    }

    // 2. Calculate totals securely
    let subtotal = 0;
    const orderItems = items.map(item => {
      const product = products.find(p => p._id.toString() === item.productId);
      if (!product) throw new Error(`Product not found: ${item.productId}`);
      const price = product.price;
      subtotal += price * item.quantity;
      return {
        productId: product._id,
        name: product.name,
        image: Array.isArray(product.images) ? product.images[0] : product.image,
        price,
        quantity: item.quantity,
      };
    });

    const tax = Math.round(subtotal * 0.05); // Example: 5% tax
    const shippingPrice = 2; // Example: flat shipping
    const total = subtotal + tax + shippingPrice;

    // 3. Create order in DB with Pending status (no paymentIntentId yet)
    order = new Order({
      userId,
      userEmail: shippingData.email,
      phone: shippingData.phone,
      items: orderItems,
      shippingAddress: {
        address: shippingData.address,
        city: shippingData.city,
        postalCode: shippingData.zipCode,
        country: "PK",
      },
      paymentMethod: "Card",
      subtotal,
      tax,
      shippingPrice,
      total,
      paymentStatus: "Pending",
      deliveryStatus: "Pending",
    });
    await order.save();

    // 4. Find or create Stripe customer
    let customer;
    const existingCustomers = await stripe.customers.list({
      email: shippingData.email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      customer = existingCustomers.data[0];
      await stripe.customers.update(customer.id, {
        name: shippingData.fullName,
        phone: shippingData.phone,
        address: {
          line1: shippingData.address,
          city: shippingData.city,
          postal_code: shippingData.zipCode,
          country: "PK",
        },
        metadata: {
          ...shippingData,
        },
      });
    } else {
      customer = await stripe.customers.create({
        email: shippingData.email,
        name: shippingData.fullName,
        phone: shippingData.phone,
        address: {
          line1: shippingData.address,
          city: shippingData.city,
          postal_code: shippingData.zipCode,
          country: "PK",
        },
        metadata: {
          ...shippingData,
        },
      });
    }

    // 5. Create PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: total * 100,
      currency,
      customer: customer.id,
      receipt_email: shippingData.email,
      shipping: {
        name: shippingData.fullName,
        address: {
          line1: shippingData.address,
          city: shippingData.city,
          postal_code: shippingData.zipCode,
          country: "PK",
        },
        phone: shippingData.phone,
      },
      metadata: {
        userId,
        orderId: order._id.toString(), // Link PaymentIntent to Order
        phone: shippingData.phone,
        subtotal: subtotal.toString(),
        tax: tax.toString(),
        shippingPrice: shippingPrice.toString(),
        total: total.toString(),
      },
    });

    // 6. Update order with paymentIntentId
    order.paymentIntentId = paymentIntent.id;
    await order.save();

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      orderId: order._id,
    });
  } catch (error) {
    console.error("PaymentIntent error:", error);

    // If order was created but payment intent failed, mark order as Failed
    if (order && order._id) {
      try {
        await Order.findByIdAndUpdate(order._id, {
          paymentStatus: "Failed",
          deliveryStatus: "Cancelled",
          failureReason: error.message,
          failedAt: new Date()
        });
        console.log(`Order ${order._id} marked as Failed due to payment intent creation error`);
      } catch (updateError) {
        console.error("Failed to update order status:", updateError);
      }
    }

    res.status(500).json({ error: error.message });
  }
};

// Test endpoint to send payment success email
export const sendSuccessEmailTest = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: "Order ID is required" });
    }

    // Find the order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Send the email
    const emailSent = await sendPaymentSuccessEmail({
      userEmail: order.userEmail,
      customerName: order.userEmail?.split('@')[0] || 'Valued Customer',
      orderId: order._id,
      items: order.items,
      subtotal: order.subtotal,
      tax: order.tax,
      shippingPrice: order.shippingPrice,
      total: order.total,
      shippingAddress: order.shippingAddress,
      paymentMethod: order.paymentMethod,
      phone: order.phone
    });

    if (emailSent) {
      res.json({
        success: true,
        message: `Payment success email sent to ${order.userEmail}`,
        orderId: order._id
      });
    } else {
      res.status(500).json({ error: "Failed to send email" });
    }
  } catch (error) {
    console.error("Test email error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Create COD order directly without payment processing
export const createCODOrder = async (req, res) => {
  try {
    const { userId, shippingData, items } = req.body;

    // 1. Validate and fetch products from DB
    const productIds = items.map(item => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });

    if (products.length !== items.length) {
      return res.status(400).json({ error: "Some products not found." });
    }

    // 2. Calculate totals securely
    let subtotal = 0;
    const orderItems = items.map(item => {
      const product = products.find(p => p._id.toString() === item.productId);
      if (!product) throw new Error(`Product not found: ${item.productId}`);
      const price = product.price;
      subtotal += price * item.quantity;
      return {
        productId: product._id,
        name: product.name,
        image: Array.isArray(product.images) ? product.images[0] : product.image,
        price,
        quantity: item.quantity,
      };
    });

    const tax = Math.round(subtotal * 0.05); // 5% tax
    const shippingPrice = 2; // Flat shipping
    const total = subtotal + tax + shippingPrice;

    // 3. Create COD order directly
    const order = new Order({
      userId,
      userEmail: shippingData.email,
      phone: shippingData.phone,
      items: orderItems,
      shippingAddress: {
        address: shippingData.address,
        city: shippingData.city,
        postalCode: shippingData.zipCode,
        country: "PK",
      },
      paymentMethod: "COD",
      subtotal,
      tax,
      shippingPrice,
      total,
      paymentStatus: "Pending", // Payment will be collected on delivery
      deliveryStatus: "Pending",
    });

    await order.save();

    // 4. Update product stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity, sales: item.quantity } }
      );
    }

    // 5. Send confirmation email (optional)
    try {
      await sendPaymentSuccessEmail(
        shippingData.email,
        shippingData.fullName,
        order._id.toString(),
        orderItems,
        total,
        "COD",
        {
          address: shippingData.address,
          city: shippingData.city,
          postalCode: shippingData.zipCode
        },
        shippingData.phone,
        subtotal,
        tax,
        shippingPrice
      );
    } catch (emailError) {
      console.error("Failed to send COD confirmation email:", emailError);
      // Don't fail the order creation if email fails
    }

    res.status(201).json({
      success: true,
      message: "COD order created successfully",
      orderId: order._id,
      orderDetails: {
        id: order._id,
        paymentMethod: "COD",
        total,
        subtotal,
        tax,
        shippingPrice,
        paymentStatus: "Pending",
        deliveryStatus: "Pending",
        items: orderItems
      }
    });

  } catch (error) {
    console.error("COD order creation error:", error);
    res.status(500).json({
      error: "Failed to create COD order",
      message: error.message
    });
  }
};