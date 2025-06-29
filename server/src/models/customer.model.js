import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";

const addressSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["home", "work", "other"],
    required: true,
  },
  label: {
    type: String,
    trim: true,
  },
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  street: {
    type: String,
    required: true,
    trim: true,
  },
  city: {
    type: String,
    required: true,
    trim: true,
  },
  state: {
    type: String,
    required: true,
    trim: true,
  },
  zipCode: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^\d{5}(-\d{4})?$/.test(v),
      message: (props) => `${props.value} is not a valid zip code!`,
    },
  },
  country: {
    type: String,
    default: "United States",
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
});


const customerSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      minlength: [4, "Username must be at least 4 characters long"],
      maxlength: [30, "Username can't be more than 20 characters"],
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
    phoneNumber: {
      type: String,
      required: false
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      select: false,
    },
    addresses: {
      type: [addressSchema],
      default: [],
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
    expiresAt: {
      type: Date,
      index: { expires: "1m" },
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
