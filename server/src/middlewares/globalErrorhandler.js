import logger from "../utils/logger.js";
// import { clearUploadsFolder } from "./uploadMiddleware.js";

const globalErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = statusCode >= 400 && statusCode < 500 ? "fail" : "error";

  if (err.name === "ValidationError") {
    const message = `Invalid input data: ${Object.values(err.errors)
      .map((el) => el.message)
      .join(". ")}`;

    logger.warn(message);
    if (req.file) clearUploadsFolder();

    return res.status(400).json({ status: "fail", message });
  }

  if (err.isOperational) {
    logger.error(`Operational error: ${err.message}`);
    return res.status(statusCode).json({ status, message: err.message });
  }

  logger.error(`Unexpected error: ${err.message} - Stack: ${err.stack}`);
  return res.status(500).json({
    status: "error",
    message: "Something went very wrong!",
  });
};

export default globalErrorHandler;
