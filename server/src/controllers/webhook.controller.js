// import Stripe from "stripe";
// import Order from "../models/order.model.js";
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// export const stripeWebhook = async (req, res) => {
//   const sig = req.headers["stripe-signature"];
//   let event;
// console.log("Received webhook event:");
//   try {
//     event = stripe.webhooks.constructEvent(
//       req.body,
//       sig,
//       process.env.STRIPE_WEBHOOK_SECRET // Set this from your Stripe dashboard
//     );
//   } catch (err) {
//     console.error("Webhook signature verification failed.", err.message);
//     return res.status(400).send(`Webhook Error: ${err.message}`);
//   }

//   // // Handle the event
//   // if (event.type === "payment_intent.succeeded") {
//   //   const paymentIntent = event.data.object;
//   //   // Extract metadata and customer info
//   //   const metadata = paymentIntent.metadata;
//   //   const customerId = paymentIntent.customer;
//   //   // TODO: Create your order in the database here using metadata/customer info
//   //   console.log("Payment succeeded! Create order with:", metadata, customerId);
//   // }

//    // Handle the event
//    if (event.type === "payment_intent.succeeded") {
//     const paymentIntent = event.data.object;
//     const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
//     if (order) {
//       order.paymentStatus = "Paid";
//       order.paymentDetails = {
//         id: paymentIntent.id,
//         receiptUrl: paymentIntent.charges?.data?.[0]?.receipt_url,
//       };
//       await order.save();
//       console.log(`Order ${order._id} marked as Paid`);
//       res.json({ received: true });
//     } else {
//       // Order not found yet, let Stripe retry the webhook
//       console.warn(`Order not found for PaymentIntent ${paymentIntent.id}, will retry`);
//       return res.status(400).send("Order not found, please retry");
//     }
//   }

//   res.json({ received: true });
// };


import Stripe from "stripe";
import Order from "../models/order.model.js";
import { sendPaymentSuccessEmail } from "../services/emailService.js";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;
  console.log("Received webhook event:");
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET // Set this from your Stripe dashboard
    );
  } catch (err) {
    console.error("Webhook signature verification failed.", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle payment_intent.succeeded
  console.log("Handling payment_intent.succeeded event", event);

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    try {
      const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
      if (order) {
        order.paymentStatus = "Paid";
        order.paymentDetails = {
          id: paymentIntent.id,
          receiptUrl: paymentIntent.charges?.data?.[0]?.receipt_url,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          paymentMethod: paymentIntent.charges?.data?.[0]?.payment_method_details?.type,
          cardLast4: paymentIntent.charges?.data?.[0]?.payment_method_details?.card?.last4,
          brand: paymentIntent.charges?.data?.[0]?.payment_method_details?.card?.brand,
          status: paymentIntent.status,
          created: paymentIntent.created,
        };
        await order.save();
        console.log(`Order ${order._id} marked as Paid`);

        // Send payment success email
        try {
          await sendPaymentSuccessEmail({
            userEmail: order.userEmail,
            customerName: paymentIntent.shipping?.name || order.userEmail?.split('@')[0] || 'Valued Customer',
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
        } catch (emailError) {
          console.error('Failed to send payment success email:', emailError);
          // Don't fail the webhook if email fails
        }

        return res.json({ received: true });
      } else {
        // Order not found yet, let Stripe retry the webhook
        console.warn(`Order not found for PaymentIntent ${paymentIntent.id}, will retry`);
        return res.status(400).send("Order not found, please retry");
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      return res.status(500).send("Internal server error");
    }
  }

  // Handle payment_intent.payment_failed
  if (event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object;
    try {
      const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
      if (order) {
        order.paymentStatus = "Failed";
        order.deliveryStatus = "Cancelled";
        order.failureReason = paymentIntent.last_payment_error?.message || "Payment failed";
        order.failedAt = new Date();
        await order.save();
        console.log(`Order ${order._id} marked as Failed due to payment failure`);
        return res.json({ received: true });
      } else {
        console.warn(`Order not found for PaymentIntent ${paymentIntent.id}, will retry`);
        return res.status(400).send("Order not found, please retry");
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      return res.status(500).send("Internal server error");
    }
  }

  // Handle payment_intent.canceled
  if (event.type === "payment_intent.canceled") {
    const paymentIntent = event.data.object;
    try {
      const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
      if (order) {
        order.paymentStatus = "Cancelled";
        order.deliveryStatus = "Cancelled";
        order.failureReason = paymentIntent.cancellation_reason || "Payment cancelled by user or system";
        order.failedAt = new Date();
        await order.save();
        console.log(`Order ${order._id} marked as Cancelled`);
        return res.json({ received: true });
      } else {
        console.warn(`Order not found for PaymentIntent ${paymentIntent.id}, will retry`);
        return res.status(400).send("Order not found, please retry");
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      return res.status(500).send("Internal server error");
    }
  }

  // For all other events
  res.json({ received: true });
};