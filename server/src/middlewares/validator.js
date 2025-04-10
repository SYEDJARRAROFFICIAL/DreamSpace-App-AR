import { body, validationResult } from "express-validator";
import logger from "../utils/logger.js";

const logValidation = (req, res, next) => {
  logger.info(
    `Validating request: ${req.method} ${req.originalUrl} | IP: ${req.ip}`
  );
  next();
};

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg);

    logger.warn(
      `Validation Error: ${JSON.stringify(errorMessages)} | ${req.method} ${
        req.originalUrl
      } | IP: ${req.ip}`
    );

    return res.status(400).json({
      status: "error",
      errors: errorMessages,
    });
  }
  next();
};

export const validateSignup = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isLength({ min: 3 })
    .withMessage("Username must be at least 3 characters long"),

  body("email").normalizeEmail().isEmail().withMessage("Invalid email format"),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),

  handleValidationErrors,
];

export const validateLogin = [
  logValidation,
  body("email").normalizeEmail().isEmail().withMessage("Invalid email format"),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

export const validateVerifyOTP = [
  body("otp")
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: 6, max: 6 })
    .withMessage("Invalid OTP"),

  handleValidationErrors,
];

export const validateResendOTP = [
  body("email").normalizeEmail().isEmail().withMessage("Invalid email format"),
  handleValidationErrors,
];

export const validateRefreshToken = [
  body("refreshToken").notEmpty().withMessage("Refresh token is required"),

  handleValidationErrors,
];

export const validateForgotPassword = [
  body("email").normalizeEmail().isEmail().withMessage("Invalid email format"),

  handleValidationErrors,
];

export const validateLogout = [
  body("refreshToken").notEmpty().withMessage("Refresh token is required"),

  handleValidationErrors,
];

export const validateResetPassword = [
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("confirmPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  handleValidationErrors,
];

export const validateProduct = [
  body("name").notEmpty().withMessage("Product name is required"),
  body("description").notEmpty().withMessage("Product description is required"),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
  body("discount")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Discount must be between 0 and 100"),
  body("stock")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative number"),
  body("category").notEmpty().withMessage("Category is required"),
];
