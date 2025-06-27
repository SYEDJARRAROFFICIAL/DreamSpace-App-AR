import jwt from "jsonwebtoken";
import Customer from "../models/customer.model.js";
import AppError from "../utils/appError.js";
import logger from "../utils/logger.js";
import tryCatch from "../utils/tryCatch.js";

export const protect = tryCatch(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1]; // Extract token
  }

  if (!token) {
    logger.warn("Unauthorized access - No token provided");
    return next(new AppError("Not authorized, please log in", 401));
  }

  try {
    // Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // const customer = await Customer.findById(decoded.id).select(
    //   "_id name email "
    // );
    const customer = await Customer.findById(decoded.id).select("-password");
    console.log('====================================');
    console.log(`customer: ${JSON.stringify(customer)}`);
    console.log('====================================');

    if (!customer) {
      logger.warn("Unauthorized access attempt - User not found");
      return next(new AppError("User no longer exists", 401));
    }
console.log(`Authenticated user: ${customer.username} (${customer.email})`);
    req.customer = customer;
    next();
  } catch (error) {
    logger.warn(`JWT Error: ${error.message}`);

    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token expired, please log in again", 401));
    }

    return next(new AppError("Invalid Token", 401));
  }
});
