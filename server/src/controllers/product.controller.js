import Product from "../models/product.model.js";
import AppError from "../utils/appError.js";
import tryCatch from "../utils/tryCatch.js";
import logger from "../utils/logger.js";
import Category from "../models/category.model.js";

export const getProducts = async (req, res) => {
  console.log("Fetching products...");

  try {
    const {
      page = 1,
      limit = 12,
      keyword = "",
      category,
      brand,
      isFeatured,
      isCarousel,
      isRecent,
      sort,
    } = req.query;

    const filters = {};

    // Search
    if (keyword) {
      filters.$text = { $search: keyword };
    }

    // Filters
    if (category) {
      filters.category = category;
    }
    if (brand) {
      filters.brand = brand;
    }
    if (isFeatured) {
      filters.isFeatured = isFeatured === "true";
    }
    if (isCarousel) {
      filters.isCarousel = isCarousel === "true";
    }
    if (isRecent) {
      filters.isRecent = isRecent === "true";
    }

    // Sorting logic
    let sortOption = { createdAt: -1 }; // default: newest first
    if (sort === "price_low") sortOption = { price: 1 };
    if (sort === "price_high") sortOption = { price: -1 };
    if (sort === "newest") sortOption = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };

    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(filters)
      .populate("category", "name")
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(filters);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      products,
    });
  } catch (err) {
    console.error("Error in getProducts:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export const getProductById = tryCatch(async (req, res, next) => {
  const { id } = req.params;

  const product = await Product.findById(id);

  if (!product) {
    logger.warn(`Product not found | ID: ${id}`);
    return next(new AppError("Product not found", 404));
  }

  logger.info(`Fetched product | ID: ${id}`);
  res.status(200).json({
    status: "success",
    product,
  });
});

export const toggleFavourite = tryCatch(async (req, res, next) => {
  const customerId = req.customer._id;
  const productId = req.params.id;

  const product = await Product.findById(productId);
  if (!product) {
    logger.warn(`Favourite toggle failed - Product not found: ${productId}`);
    return next(new AppError("Product not found", 404));
  }

  const isFavourite = product.favouriteBy.includes(customerId);

  if (isFavourite) {
    product.favouriteBy.pull(customerId);
    logger.info(
      `Product ${productId} removed from favourites by ${customerId}`
    );
  } else {
    product.favouriteBy.push(customerId);
    logger.info(`Product ${productId} added to favourites by ${customerId}`);
  }

  await product.save();

  res.status(200).json({
    status: "success",
    message: isFavourite
      ? "Product removed from favourites"
      : "Product added to favourites",
  });
});

export const getFavouriteProducts = tryCatch(async (req, res, next) => {
  const customerId = req.customer._id;

  const products = await Product.find({ favouriteBy: customerId }).select(
    "-__v"
  );

  logger.info(
    `Fetched ${products.length} favourite products for ${customerId}`
  );

  res.status(200).json({
    status: "success",
    count: products.length,
    data: products,
  });
});
