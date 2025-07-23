import multer from "multer";
import cloudinary from "../config/cloudinary.js"; // Import Cloudinary config
import logger from "../utils/logger.js";
import AppError from "../utils/appError.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    logger.warn(`Upload failed: Unsupported file type (${file.mimetype})`);
    cb(new AppError("Only image files are allowed!", 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
}).array("images", 5);

export const uploadMiddleware = (req, res, next) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      logger.error(`Multer Error: ${err.message}`);
      return next(new AppError(`Upload Error: ${err.message}`, 400));
    } else if (err) {
      logger.error(`Upload Failed: ${err.message}`);
      return next(new AppError(err.message, 400));
    }

    logger.info(`Uploaded ${req.files.length} images successfully`);
    next();
  });
};
