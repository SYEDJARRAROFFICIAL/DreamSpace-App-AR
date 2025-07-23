import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxLength: [200, "Product name cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      maxLength: [2000, "Description cannot exceed 2000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price must be a positive value"],
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"],
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"],
    },
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },
    images: [
      {
        public_id: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    variants: [
      {
        color: String,
        size: String,
        additionalPrice: { type: Number, default: 0 },
        stock: { type: Number, default: 0 },
      },
    ],
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isCarousel: {
      type: Boolean,
      default: false,
    },
    isRecent: {
      type: Boolean,
      default: false,
    },
    favouriteBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
      },
    ],
    favouriteCount: {
      type: Number,
      default: 0,
    },
    sales: {
      type: Number,
      default: 0,
    },
    model3d: {
      url: String,
      public_id: String,
      filename: String
    },
    isAR: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Auto-calculate final price after discount
productSchema.pre("save", function (next) {
  this.finalPrice = this.price - (this.price * this.discount) / 100;
  this.inStock = this.stock > 0;
  this.favouriteCount = this.favouriteBy.length;
  next();
});

// Update `finalPrice` & `inStock` on update
productSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate();
  if (update.price || update.discount) {
    update.finalPrice =
      update.price - (update.price * (update.discount || 0)) / 100;
  }
  if (update.stock !== undefined) {
    update.inStock = update.stock > 0;
  }
  next();
});

// Indexing for optimized queries
productSchema.index({ name: "text", description: "text", tags: "text" });

const Product = mongoose.model("Product", productSchema);
export default Product;
