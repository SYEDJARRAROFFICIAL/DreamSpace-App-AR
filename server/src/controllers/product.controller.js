import Product from "../models/product.model.js";
import AppError from "../utils/appError.js";
import tryCatch from "../utils/tryCatch.js";
import logger from "../utils/logger.js";

export const createProduct = tryCatch(async (req, res, next) => {
  const {
    name,
    description,
    price,
    stock,
    category,
    brand,
    tags,
    isFeatured,
    isPublished,
    isCarousel,
    isNew,
  } = req.body;

  if (!name || !description || !price || !stock || !category || !brand) {
    return next(new AppError("Missing required product fields", 400));
  }

  let images = [];
  if (req.files && req.files.length > 0) {
    images = req.files.map((file) => ({
      public_id: file.filename,
      url: file.path,
    }));
  }

  const finalPrice = discount ? price - (price * discount) / 100 : price;

  const newProduct = await Product.create({
    name,
    description,
    price,
    discount: discount || 0,
    finalPrice,
    stock,
    category,
    brand,
    images,
    tags: tags ? tags.split(",") : [],
    isFeatured: isFeatured || false,
    isPublished: isPublished || true,
    isCarousel: isCarousel || false,
    isNew: isNew || false,
  });

  logger.info(`Product created: ${newProduct.name}`);

  res.status(201).json({
    status: "success",
    message: "Product created successfully",
    product: newProduct,
  });
});
