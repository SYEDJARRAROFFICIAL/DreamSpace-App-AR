import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";

const customerSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      minlength: [4, "Username must be at least 4 characters long"],
      maxlength: [20, "Username can't be more than 20 characters"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      select: false,
    },
    avatar: {
      type: String,
      default: "",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      code: String,
      expiresAt: Date,
    },
    otpVerified: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
      index: { expires: "15s" },
    },
  },
  { timestamps: true }
);

customerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

customerSchema.methods.comparePassword = async function (Pass) {
  return bcrypt.compare(Pass, this.password);
};

const Customer = mongoose.model("Customer", customerSchema);
export default Customer;
