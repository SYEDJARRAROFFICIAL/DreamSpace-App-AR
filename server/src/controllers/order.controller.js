import Order from "../models/order.model.js";
import Customer from "../models/customer.model.js";
import Product from "../models/product.model.js";



// 2. Update order payment status (for Stripe webhook)
export const markOrderPaid = async (req, res) => {
  try {
    const { paymentIntentId, paymentDetails } = req.body;
    const order = await Order.findOne({ "paymentDetails.id": paymentIntentId });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    order.paymentStatus = "Paid";
    order.paymentDetails = {
      ...order.paymentDetails,
      ...paymentDetails,
    };
    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update COD order payment status when payment is collected
export const markCODOrderPaid = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { collectedBy, collectionNotes } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.paymentMethod !== "COD") {
      return res.status(400).json({ error: "This order is not a COD order" });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({ error: "Payment already collected for this order" });
    }

    order.paymentStatus = "Paid";
    order.deliveryStatus = "Delivered";
    order.deliveredAt = new Date();
    order.paymentDetails = {
      collectedBy: collectedBy || "Delivery Agent",
      collectionDate: new Date(),
      notes: collectionNotes || "Payment collected on delivery"
    };

    await order.save();

    res.json({
      success: true,
      message: "COD payment marked as collected",
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. Get all orders for a user
export const getUserOrders = async (req, res) => {
  console.log(`User ID: ${req.customer._id}`); // Debugging line to check user ID
  try {
    console.log("Fetching user orders for user ID:", req.customer._id);
    const userId = req.customer._id; // Assuming auth middleware sets req.user
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. Get a single order (user or admin)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId", "name email")
      .populate("items.productId", "name image");
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    // Optionally: check if user is owner or admin
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// In your backend order controller
// export const getOrderById = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id)
//       .populate("userId", "name email")
//       .populate("items.productId", "name image");

//     if (!order) {
//       return res.status(404).json({ error: "Order not found" });
//     }

//     // Parse string image objects into proper JSON
//     const orderData = order.toObject();
//     if (orderData.items && Array.isArray(orderData.items)) {
//       orderData.items = orderData.items.map(item => {
//         if (typeof item.image === 'string' && item.image.includes('public_id')) {
//           try {
//             // Parse the string to get the URL
//             const urlMatch = item.image.match(/url: '([^']+)'/);
//             if (urlMatch && urlMatch[1]) {
//               item.image = { url: urlMatch[1] };
//             }
//           } catch (e) {
//             console.error('Error parsing image:', e);
//           }
//         }
//         return item;
//       });
//     }

//     res.json(orderData);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };



// 5. Get all orders (admin)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// // 6. Cancel order (user)
// export const cancelOrder = async (req, res) => {
//   res.json({ message: "Order canceliing attempt"});
//   try {
//     const userId = req.customer._id; // Set by auth middleware
//     const order = await Order.findById(req.params.id);

//     if (!order) {
//       return res.status(404).json({ error: "Order not found" });
//     }

//     // Check if the order belongs to the authenticated user
//     if (order.userId.toString() !== userId.toString()) {
//       return res.status(403).json({ error: "Not authorized to cancel this order" });
//     }

//     // Only allow cancel if status is Pending
//     if (order.deliveryStatus !== "Pending") {
//       return res.status(400).json({ error: "Only pending orders can be cancelled" });
//     }

//     order.deliveryStatus = "Cancelled";
//     await order.save();

//     res.json({ message: "Order cancelled successfully", order });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };


// 6. Cancel order (user)
export const cancelOrder = async (req, res) => {
  try {
    // Remove debug line that sends response prematurely
    // res.json({ message: "Order canceliing attempt"}); <- REMOVE THIS LINE

    const userId = req.customer._id; // Set by auth middleware
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if the order belongs to the authenticated user
    if (order.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: "Not authorized to cancel this order" });
    }

    // Only allow cancel if status is Pending
    if (order.deliveryStatus !== "Pending") {
      return res.status(400).json({ error: "Only pending orders can be cancelled" });
    }

    order.deliveryStatus = "Cancelled";
    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 7. (Optional) Delete order (admin)
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};