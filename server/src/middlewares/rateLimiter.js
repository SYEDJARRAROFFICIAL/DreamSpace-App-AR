import rateLimit from "express-rate-limit";
import logger from "../utils/logger.js";

const rateLimitLogger = (req, res, next) => {
  const retryAfterSeconds =
    Math.ceil(req.rateLimit.resetTime - Date.now()) / 1000;
  logger.warn(
    `Rate limit exceeded: ${req.method} ${req.originalUrl} | IP: ${req.ip}`
  );
  res.set("Retry-After", retryAfterSeconds);
  return res.status(429).json({
    status: "error",
    message: `Too many requests. Try again in ${retryAfterSeconds.toFixed(
      0
    )} seconds.`,
    retryAfter: retryAfterSeconds.toFixed(0),
  });
};

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,

  handler: rateLimitLogger,
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  handler: rateLimitLogger,
  standardHeaders: true,
  legacyHeaders: false,
});

export const productRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests, please try again later.",
});
