import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: String, // Store product name at order time
    image: String, // Store product image at order time
    price: {
      type: Number,
      required: true,
    }, // Price at order time
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    customerId: {
      type: String, // Stripe or payment gateway customer ID
    },
    phone: {
      type: String,
      required: true,
    },
    items: [orderItemSchema],
    shippingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true, default: "Pakistan" },
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "Card", "UPI"],
      default: "Card",
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
      default: 0,
    },
    tax: {
      type: Number,
      required: true,
      default: 0,
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
      default: 0,
    },
    deliveryStatus: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Cancelled"],
      default: "Pending",
    },
    paymentIntentId: { type: String },
    paymentDetails: {
      id: { type: String }, // Payment gateway payment ID
      receiptUrl: { type: String }, // Payment gateway receipt URL
    },
    failureReason: { type: String }, // Reason for payment/order failure
    failedAt: { type: Date }, // When the order failed
    deliveredAt: Date,
  },
  { timestamps: true }
);


const Order = mongoose.model("Order", orderSchema);
export default Order;



// // Calculate subtotal and total before saving
// orderSchema.pre("save", function (next) {
//   this.tax = this.items.reduce(
//     (sum, item) => sum + item.price * item.quantity * 0.05, // Assuming 5% tax
//     0
//   );
//   this.shippingPrice = this.items.length > 0 ? 200 : 0; // Flat shipping fee of 200 if items exist
//   this.subtotal = this.items.reduce(
//     (sum, item) => sum + item.price * item.quantity,
//     0
//   );
//   this.total = this.subtotal + this.tax + this.shippingPrice;
//   next();
// });
