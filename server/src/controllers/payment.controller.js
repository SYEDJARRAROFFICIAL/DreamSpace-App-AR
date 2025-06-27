import Stripe from "stripe";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPaymentIntent = async (req, res) => {
  let order = null; // Track order for cleanup on failure
  
  try {
    const { userId, shippingData, items, currency = "usd" } = req.body;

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
        country: "US",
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
          country: "US",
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
          country: "US",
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
          country: "US",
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