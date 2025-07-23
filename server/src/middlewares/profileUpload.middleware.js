import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import logger from "../utils/logger.js";
import AppError from "../utils/appError.js";

const storage = multer.memoryStorage();
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        logger.warn(`Profile upload failed: Unsupported file type (${file.mimetype})`);
        cb(new AppError("Only image files are allowed for profile pictures!", 400), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit for profile pictures
}).single("avatar"); // Single file upload for avatar

export const profileUploadMiddleware = (req, res, next) => {
    upload(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            logger.error(`Profile Upload Multer Error: ${err.message}`);
            return next(new AppError(`Profile Upload Error: ${err.message}`, 400));
        } else if (err) {
            logger.error(`Profile Upload Failed: ${err.message}`);
            return next(new AppError(err.message, 400));
        }

        if (req.file) {
            logger.info(`Profile avatar uploaded successfully: ${req.file.path}`);
            // Add the Cloudinary URL to the request body
            req.body.avatar = req.file.path;
        }

        next();
    });
};

// Helper function to delete old avatar from Cloudinary
export const deleteOldAvatar = async (avatarUrl) => {
    try {
        if (avatarUrl && avatarUrl.includes('cloudinary.com')) {
            // Extract public_id from Cloudinary URL
            const parts = avatarUrl.split('/');
            const filename = parts[parts.length - 1];
            const publicId = `profile-avatars/${filename.split('.')[0]}`;

            const result = await cloudinary.uploader.destroy(publicId);
            logger.info(`Old avatar deleted from Cloudinary: ${publicId}`);
            return result;
        }
    } catch (error) {
        logger.error(`Failed to delete old avatar: ${error.message}`);
        // Don't throw error as this is not critical
    }
};
