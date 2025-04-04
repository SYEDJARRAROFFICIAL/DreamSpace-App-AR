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

export const getAllProducts = tryCatch(async (req, res, next) => {
  // Pagination
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  // Filtering
  const keyword = req.query.keyword || "";
  const category = req.query.category;
  const brand = req.query.brand;
  const isFeatured = req.query.isFeatured;
  const isNew = req.query.isNew;
  const minPrice = parseFloat(req.query.minPrice) || 0;
  const maxPrice = parseFloat(req.query.maxPrice) || Infinity;

  // Sorting
  const sortBy = req.query.sortBy || "createdAt";
  const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

  const filter = {
    price: { $gte: minPrice, $lte: maxPrice },
  };

  if (keyword) {
    filter.$text = { $search: keyword };
  }

  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (isFeatured !== undefined) filter.isFeatured = isFeatured === "true";
  if (isNew !== undefined) filter.isNew = isNew === "true";

  const total = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  logger.info(`Fetched ${products.length} products with filters`);

  res.status(200).json({
    status: "success",
    total,
    page,
    pages: Math.ceil(total / limit),
    products,
  });
});
