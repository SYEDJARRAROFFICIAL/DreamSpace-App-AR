import logger from "../config/logger.js";

const tryCatch = (handler) => {
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      logger.error(
        `Error in ${req.method} ${req.originalUrl}: ${error.message}`,
        {
          stack: error.stack,
          ip: req.ip,
          user: req.user ? req.user.email : "Unauthenticated",
        }
      );

      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
      });
    }
  };
};

export default tryCatch;
