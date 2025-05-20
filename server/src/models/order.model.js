import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  image: {
    type: String
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
  },
  items: [orderItemSchema],
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: {
      type: String,
      default: "Pakistan"
    },
    phone: String
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ["COD", "Card", "UPI"],
    default: "Card"
  },
  itemsPrice: {
    type: Number,
    required: true,
    default: 0
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Pending"
  },
  deliveredAt: Date
}, { timestamps: true });

// Calculate totals before saving
orderSchema.pre("save", function(next) {
  this.itemsPrice = this.items.reduce(
    (sum, item) => sum + (item.price * item.quantity),
    0
  );
  this.totalPrice = this.itemsPrice + this.shippingPrice;
  next();
});

const Order = mongoose.model("Order", orderSchema);
export default Order;