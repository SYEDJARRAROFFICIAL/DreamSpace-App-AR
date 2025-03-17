import Customer from "../models/Customer.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import generateOTP from "../utils/generateOTP.js";
import sendEmail from "../utils/sendEmail.js";
import jwt from "jsonwebtoken";
import redisClient from "../config/redis.js";

const signup = catchAsync(async (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return next(new AppError("Please provide all required fields", 400));
  }

  const existingUser = await Customer.findOne({ email }).select("+password");
  if (existingUser) return next(new AppError("Email already exists", 400));

  // Generate OTP & store in Redis
  const otp = generateOTP();
  await redisClient.set(`otp:${email}`, otp, { EX: 300 }); // Expire in 5 min

  // Send OTP via email
  await sendEmail(email, "Your Verification Code", `Your OTP: ${otp}`);

  res.status(200).json({
    status: "success",
    message: "OTP sent to your email. Please verify.",
  });
});

// OTP Verification & Account Creation
const verifyOTP = catchAsync(async (req, res, next) => {
  const { email, otp } = req.body;

  // Get OTP from Redis
  const storedOTP = await redisClient.get(`otp:${email}`);
  if (!storedOTP || storedOTP !== otp) {
    return next(new AppError("Invalid or expired OTP", 400));
  }

  // Remove OTP from Redis
  await redisClient.del(`otp:${email}`);

  // Create Customer
  const newCustomer = await Customer.create(req.body);

  // Generate JWT
  const token = jwt.sign({ id: newCustomer._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.status(201).json({
    status: "success",
    message: "Account created successfully!",
    token,
    user: newCustomer,
  });
});

export { signup, verifyOTP };
