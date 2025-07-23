import Customer from "../models/customer.model.js";
import { v2 as cloudinary } from "cloudinary";
import AppError from "../utils/appError.js";
import generateOTP from "../utils/generateOTP.js";
import sendEmail from "../utils/sendEmail.js";
import { OTP_EMAIL, SUCCESS_SIGNUP_TEMPLATE } from "../mails/emailTemplates.js";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";
import RefreshToken from "../models/refreshToken.model.js";
import { getPublicIdFromUrl } from "../utils/helper.js";
import tryCatch from "../utils/tryCatch.js";
import sharp from "sharp";
import { deleteOldAvatar } from "../middlewares/profileUpload.middleware.js";

//access token
const generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "45m",
  });
};

//refresh token
const generateRefreshToken = async (id) => {
  const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
  await RefreshToken.create({
    customerId: id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  return refreshToken;
};

export const googleLogin = tryCatch(async (req, res, next) => {
  const user = req.user;

  if (!user) {
    logger.warn("Google login failed: No user found in request");
    return next(new AppError("User not found", 400));
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = await generateRefreshToken(user._id);

  logger.info(`User logged in via Google: ${user.email}`);

  res.status(200).json({
    status: "success",
    message: "Google login successful",
    accessToken,
    refreshToken,
    customer: {
      id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      isVerified: user.isVerified,
    },
  });
});

export const login = tryCatch(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }

  const customer = await Customer.findOne({ email }).select("+password");

  if (!customer) {
    logger.warn(`Login failed: No user found with email ${email}`);
    return next(new AppError("Invalid email or password", 401));
  }
  if (!customer.isVerified) {
    logger.warn(`Login failed: User ${email} is not verified`);
    return next(new AppError("User not verified", 403));
  }

  const isPasswordValid = await customer.comparePassword(password);
  if (!isPasswordValid) {
    logger.warn(`Login failed: Incorrect password for ${email}`);
    return next(new AppError("Invalid email or password", 401));
  }

  const accessToken = generateAccessToken(customer._id);
  const refreshToken = await generateRefreshToken(customer._id);

  logger.info(`User logged in: ${email}`);

  res.status(200).json({
    status: "success",
    message: "Login successful",
    accessToken,
    refreshToken,
    customer: {
      id: customer._id,
      username: customer.username,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      avatar: customer.avatar,
      isVerified: customer.isVerified,
    },
  });
});

export const signup = tryCatch(async (req, res, next) => {
  const { username, email, password } = req.body;

  // logger.info(`Signup request body: ${JSON.stringify(req.body)}`);
  // logger.info(`Signup request headers: ${JSON.stringify(req.headers)}`);

  if (!username || !email || !password) {
    return next(new AppError("Please provide all required fields", 400));
  }

  const existingUsername = await Customer.findOne({ username });
  if (existingUsername) {
    logger.warn(`Signup failed: Username ${username} already exists`);
    return next(new AppError("Username already exists", 400));
  }
  const existingUser = await Customer.findOne({ email });
  if (existingUser) {
    logger.warn(`Signup failed: Email ${email} already exists`);
    return next(new AppError("Email already exists", 400));
  }

  const otp = generateOTP();
  const expiry = new Date(Date.now() + 5 * 60 * 1000);
  logger.info(`New OTP is ${otp}`);
  const deletionTime = new Date(Date.now() + 15 * 60 * 1000);

  const newCustomer = await Customer.create({
    username,
    email,
    password,
    otp: { code: otp, expiresAt: expiry },
    isVerified: false,
    expiresAt: deletionTime,
  });

  // Send OTP via email with beautiful template
  const currentTimestamp = new Date().toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  const otpEmailHTML = OTP_EMAIL
    .replace(/{{username}}/g, username)
    .replace(/{{otpCode}}/g, otp)
    .replace(/{{expiryMinutes}}/g, '5')
    .replace(/{{timestamp}}/g, currentTimestamp);

  await sendEmail(
    email,
    "Your DreamSpace Verification Code",
    `Hello ${username},\n\nYour DreamSpace verification code is: ${otp}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this email.\n\nBest regards,\nDreamSpace Team`,
    otpEmailHTML
  );

  const token = generateAccessToken(newCustomer);

  res.status(200).json({
    status: "success",
    message: "6-digit OTP sent to your email. Please verify.",
    token,
    customer: newCustomer,
  });
});

// OTP Verification & Account Creation
export const verifyOTP = tryCatch(async (req, res, next) => {
  const { email, otp } = req.body;

  const customer = await Customer.findOne({ email });
  // console.log(customer);

  if (!customer) return next(new AppError("Invalid email 400", 400));

  if (!customer.otp || customer.otp.code !== otp) {
    return next(new AppError("Invalid OTP", 400));
  }

  if (customer.otp.expiresAt < new Date()) {
    return next(new AppError("OTP expired. Please request a new one.", 400));
  }

  await Customer.findOneAndUpdate(
    { _id: customer._id },
    {
      $unset: { otp: 1 },
      $set: { isVerified: true, expiresAt: null }, // ✅ Correct placement
    },
    { new: true }
  );

  // Generate JWT
  const token = generateAccessToken(customer._id);

  const successSignupHTML = SUCCESS_SIGNUP_TEMPLATE
    .replace(/{{username}}/g, customer.username)
    .replace(/{{year}}/g, new Date().getFullYear());

  await sendEmail(
    email,
    "Welcome to DreamSpace!",
    "Thank you for signing up with DreamSpace. We're excited to have you on board!",
    successSignupHTML
  );

  res.status(201).json({
    status: "success",
    message: "Account created successfully!",
    token,
    user: {
      id: customer._id,
      username: customer.username,
      email: customer.email,
      avatar: customer.avatar,
      isVerified: customer.isVerified,
    },
  });
});

export const resendOTP = tryCatch(async (req, res, next) => {
  const { email } = req.body;

  const customer = await Customer.findOne({
    email,
  });

  if (!customer) {
    logger.warn(`Resend OTP failed: No user found with email ${email}`);
    return next(new AppError("user not Found", 400));
  }

  if (customer.isVerified) {
    logger.warn(`Resend OTP failed: User already verified`);
    return next(new AppError("User already verified", 400));
  }

  const newOTP = generateOTP();
  logger.info(`New OTP is ${newOTP}`);
  const expiry = new Date(Date.now() + 5 * 60 * 1000);
  customer.otp = { code: newOTP, expiresAt: expiry };
  await customer.save();

  // Send OTP via email with beautiful template
  const currentTimestamp = new Date().toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  const otpEmailHTML = OTP_EMAIL
    .replace(/{{username}}/g, customer.username)
    .replace(/{{otpCode}}/g, newOTP)
    .replace(/{{expiryMinutes}}/g, '5')
    .replace(/{{timestamp}}/g, currentTimestamp);

  await sendEmail(
    email,
    "Your DreamSpace Verification Code",
    `Hello ${customer.username},\n\nYour DreamSpace verification code is: ${newOTP}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this email.\n\nBest regards,\nDreamSpace Team`,
    otpEmailHTML
  );

  logger.info(`Resend OTP: New OTP sent to ${email}`);

  res.status(200).json({
    status: "success",
    message: "New OTP sent to your email",
  });
});

export const resendResetOTP = tryCatch(async (req, res, next) => {
  const { email } = req.body;
  logger.info(`Resending reset OTP for ${email}`);
  const customer = await Customer.findOne({ email });
  if (!customer) {
    logger.warn(`Resend reset OTP failed: No user found with email ${email}`);
    return next(new AppError("User not found", 400));
  }

  const newOTP = generateOTP();
  logger.info(`New reset OTP is ${newOTP}`);
  const expiry = new Date(Date.now() + 5 * 60 * 1000);
  customer.otp = { code: newOTP, expiresAt: expiry };
  await customer.save();
  // Send OTP via email with beautiful template
  const currentTimestamp = new Date().toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });
  const otpEmailHTML = OTP_EMAIL

    .replace(/{{username}}/g, customer.username)
    .replace(/{{otpCode}}/g, newOTP)
    .replace(/{{expiryMinutes}}/g, '5')
    .replace(/{{timestamp}}/g, currentTimestamp);
  await sendEmail(
    email,
    "Your DreamSpace Password Reset Code",
    `Hello ${customer.username},\n\nYour DreamSpace password reset code is: ${newOTP}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this email.\n\nBest regards,\nDreamSpace Team`,
    otpEmailHTML
  );
  logger.info(`Resend reset OTP: New OTP sent to ${email}`);
  res.status(200).json({
    status: "success",
    message: "New reset OTP sent to your email",
  })
});


export const refreshToken = tryCatch(async (req, res, next) => {
  console.log("🔄 Refresh endpoint hit, body:", req.body);
  const { refreshToken } = req.body;
  if (!refreshToken) return next(new AppError("Access denied", 401));

  // Check if the refresh token is in the database
  const storedToken = await RefreshToken.findOne({ token: refreshToken });

  if (!storedToken)
    return next(new AppError("Invalid or expired refresh token", 403));
  if (storedToken.expiresAt < new Date()) {
    await RefreshToken.findOneAndDelete({ token: refreshToken });
    return next(new AppError("Expired refresh token", 403));
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    //generate new access token
    const accessToken = generateAccessToken(decoded.id);

    logger.info("Token refreshed successfully");

    res.status(200).json({
      status: "success",
      message: "Token refreshed successfully",
      accessToken,
    });
  } catch (error) {
    logger.error(`Error in token refresh: ${error.message}`);
    return next(new AppError("Invalid token", 400));
  }
});

export const logout = tryCatch(async (req, res, next) => {
  const { refreshToken } = req.body;
  logger.info(`Logout request body: ${JSON.stringify(req.body)}`);
  if (!refreshToken)
    return next(new AppError("No refresh token provided", 400));

  const deletedToken = await RefreshToken.findOneAndDelete({
    token: refreshToken,
  });
  if (!deletedToken) {
    logger.warn("Attempt to logout with an invalid refresh token");
    return next(new AppError("Invalid refresh token", 400));
  }

  logger.info(`User logged out and refresh token revoked`);

  res
    .status(200)
    .json({ status: "success", message: "Logged out successfully" });
});

export const forgotPassword = tryCatch(async (req, res, next) => {
  const { email } = req.body;
  logger.info(`Forgot password request for ${email}`);

  const customer = await Customer.findOne({ email });
  if (!customer) {
    logger.warn(`Forgot password failed: No user found with email ${email}`);
    return next(new AppError("User not found", 400));
  }

  const otp = generateOTP();
  logger.info(`New reset OTP is ${otp}`);
  const expiry = new Date(Date.now() + 5 * 60 * 1000);

  customer.otp = { code: otp, expiresAt: expiry };
  await customer.save();

  // Send OTP via email with beautiful template
  const currentTimestamp = new Date().toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  const otpEmailHTML = OTP_EMAIL
    .replace(/{{username}}/g, customer.username)
    .replace(/{{otpCode}}/g, otp)
    .replace(/{{expiryMinutes}}/g, '5')
    .replace(/{{timestamp}}/g, currentTimestamp);

  await sendEmail(
    email,
    "Your DreamSpace Password Reset Code",
    `Hello ${customer.username},\n\nYour DreamSpace password reset code is: ${otp}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this email.\n\nBest regards,\nDreamSpace Team`,
    otpEmailHTML
  );

  res.status(200).json({
    status: "success",
    message: "OTP sent to your email for password reset.",
  });
});

export const verifyResetOTP = tryCatch(async (req, res, next) => {
  const { email, otp } = req.body;
  logger.info(`Verifying reset OTP for ${email}`);

  const customer = await Customer.findOne({ email });
  if (!customer) {
    logger.warn(
      `Reset OTP verification failed: No user found with email: ${email}`
    );
    return next(new AppError("Invalid email", 400));
  }

  if (!customer.otp || customer.otp.code !== otp) {
    logger.warn(`Reset OTP verification failed: Invalid OTP for ${email}`);
    return next(new AppError("Invalid OTP", 400));
  }

  if (customer.otp.expiresAt < new Date()) {
    logger.warn(`Reset OTP verification failed: OTP expired for ${email}`);
    return next(new AppError("OTP expired. Please request a new one.", 400));
  }

  // Mark OTP as verified (optionally set a flag if needed)
  customer.otpVerified = true;
  logger.info(`Reset OTP verified = ${customer.otpVerified}`);
  await customer.save();
  logger.info(`Reset OTP verified for ${email}`);

  res.status(200).json({
    status: "success",
    message: "OTP verified successfully. You can reset your password now.",
  });
});

export const resetPassword = tryCatch(async (req, res, next) => {
  const { email, password, confirmPassword } = req.body;
  console.log(req.body);

  logger.info(`Resetting password for ${email}`);

  const customer = await Customer.findOne({ email });

  if (!customer) {
    logger.warn(`Password reset failed: No user found with email: ${email}`);
    return next(new AppError("User not found", 400));
  }

  if (password !== confirmPassword) {
    logger.warn(`Password reset failed: Passwords do not match for ${email}`);
    return next(new AppError("Passwords do not match.", 400));
  }

  // Set new password and remove OTP
  customer.password = password;
  customer.otp = undefined;
  customer.otpVerified = false;
  await customer.save();
  logger.info(`Password reset successfully for ${email}`);

  res.status(200).json({
    status: "success",
    message: "Password reset successfully. You can now log in.",
  });
});

export const updateProfile = tryCatch(async (req, res, next) => {
  const { email, username, avatar, phoneNumber } = req.body;

  logger.info(`Update profile request body: ${JSON.stringify(req.body)}`);
  logger.info(`Updating profile for ${email}`);

  if (phoneNumber) {
    logger.info(`Profile Number Updated: ${phoneNumber}`);
  }

  const customer = await Customer.findOne({ email });
  if (!customer) {
    logger.warn(`Profile update failed: No user found with email ${email}`);
    return next(new AppError("User not found", 400));
  }

  if (customer.isVerified === false) {
    logger.warn(`Profile update failed: User ${email} is not verified`);
    return next(new AppError("User not verified", 403));
  }

  const oldAvatarUrl = customer.avatar ? getPublicIdFromUrl(customer.avatar) : null;
  if (username) customer.username = username;
  if (phoneNumber) customer.phoneNumber = phoneNumber;

  if (req.file) {
    logger.info(`Profile picture uploaded: ${req.file.path}`);
    const imageBuffer = await sharp(req.file.buffer)
      .resize(500, 500)
      .toFormat('webp')
      .webp({ quality: 80 })
      .toBuffer();


    const dataURI = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;

    const myCLoud = await cloudinary.uploader.upload(dataURI, {
      folder: "DreamSpace/avatars",
      public_id: oldAvatarUrl,
      overwrite: true,
      invalidate: true,
    });

    customer.avatar = myCLoud.secure_url;
    logger.info(`Profile picture updated: ${customer.avatar}`);
  } else if (avatar && avatar !== customer.avatar) {
    customer.avatar = avatar;
    logger.info(`Profile picture updated: ${customer.avatar}`);
    if (oldAvatarUrl) {
      await deleteOldAvatar(oldAvatarUrl);
    }
  }
  await customer.save();
  logger.info(`Profile updated successfully for ${email}`);

  res.status(200).json({
    status: "success",
    message: "Profile updated successfully",
    customer: {
      id: customer._id,
      username: customer.username,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      avatar: customer.avatar,
      isVerified: customer.isVerified,
    },
  });
});

export const getProfile = tryCatch(async (req, res, next) => {
  const customer = req.customer;

  if (!customer) {
    logger.warn("Get profile failed: No user found in request");
    return next(new AppError("User not found", 404));
  }

  logger.info(`Profile fetched for ${customer.email}`);

  res.status(200).json({
    status: "success",
    customer: {
      id: customer._id,
      username: customer.username,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      avatar: customer.avatar,
      isVerified: customer.isVerified,
    },
  });
});

export const changePassword = tryCatch(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const customer = req.customer;
  const user = await Customer.findOne({ email: customer.email }).select("+password");

  if (!user) {
    logger.warn(`Change password failed: User not found ${customer.email}`);
    return next(new AppError("User not found", 404));
  }

  const oldPassword = user.password;
  console.log(`Old Password: ${oldPassword}`);

  // Validate required fields
  if (!currentPassword || !newPassword) {
    logger.warn(`Change password failed: Missing required fields`);
    return next(new AppError("Please provide both current and new passwords", 400));
  }

  // Validate that customer has a password (in case of social login accounts)
  if (!oldPassword) {
    logger.warn(`Change password failed: User ${customer.email} has no password set`);
    return next(new AppError("Cannot change password for social login accounts", 400));
  }

  // Use the user object that has the password field selected
  const isOldPasswordValid = await user.comparePassword(currentPassword);
  if (!isOldPasswordValid) {
    logger.warn(`Change password failed: Incorrect current password for ${customer.email}`);
    return next(new AppError("Current password is incorrect", 401));
  }

  // Check if new password is different from current password
  const isSamePassword = await user.comparePassword(newPassword);
  if (isSamePassword) {
    logger.warn(`Change password failed: New password same as current for ${customer.email}`);
    return next(new AppError("New password must be different from current password", 400));
  }

  // Update the password on the user object that has the password field
  user.password = newPassword;
  await user.save();

  logger.info(`Password changed successfully for ${customer.email}`);

  res.status(200).json({
    status: "success",
    message: "Password changed successfully",
  });
});

export const deleteAccount = tryCatch(async (req, res, next) => {
  const customer = req.customer;

  if (!customer) {
    logger.warn("Delete account failed: No user found in request");
    return next(new AppError("User not found", 404));
  }

  await Customer.findByIdAndDelete(customer._id);
  logger.info(`Account deleted successfully for ${customer.email}`);

  res.status(200).json({
    status: "success",
    message: "Account deleted successfully",
  });
}
);
