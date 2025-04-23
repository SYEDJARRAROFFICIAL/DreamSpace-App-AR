import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./src/models/product.model.js";
import Category from "./src/models/category.model.js";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

const seedProducts = async () => {
  await connectDB();

  try {
    await Product.deleteMany();

    const categories = await Category.find();
    const furniture = categories.find((cat) => cat.slug === "furniture");
    const lighting = categories.find((cat) => cat.slug === "lighting");
    const decor = categories.find((cat) => cat.slug === "decor");
    const rugs = categories.find((cat) => cat.slug === "rugs");
    const storage = categories.find((cat) => cat.slug === "storage");

    const carouselProducts = [
      {
        name: "Carousel Chair",
        description: "Stylish modern chair perfect for any room.",
        price: 149.99,
        stock: 10,
        category: furniture._id,
        brand: "DreamChairs",
        images: [
          {
            public_id: "carousel_1",
            url: "https://via.placeholder.com/300x300?text=Carousel+1",
          },
        ],
        isCarousel: true,
      },
      {
        name: "Carousel Table",
        description: "Round glass table for elegant dining.",
        price: 299.99,
        stock: 5,
        category: furniture._id,
        brand: "ElegantHomes",
        images: [
          {
            public_id: "carousel_2",
            url: "https://via.placeholder.com/300x300?text=Carousel+2",
          },
        ],
        isCarousel: true,
      },
    ];

    const featuredProducts = [
      {
        name: "Featured Sofa",
        description: "Luxurious and spacious sofa with velvet touch.",
        price: 599.99,
        stock: 8,
        category: furniture._id,
        brand: "ComfortNest",
        images: [
          {
            public_id: "featured_1",
            url: "https://via.placeholder.com/300x300?text=Featured+1",
          },
        ],
        isFeatured: true,
      },
      {
        name: "Featured Lamp",
        description: "Brighten your nights with this designer lamp.",
        price: 79.99,
        stock: 15,
        category: lighting._id,
        brand: "LightWave",
        images: [
          {
            public_id: "featured_2",
            url: "https://via.placeholder.com/300x300?text=Featured+2",
          },
        ],
        isFeatured: true,
      },
    ];

    const newProducts = [
      {
        name: "New Arrived Rug",
        description: "Soft Persian rug for cozy homes.",
        price: 199.99,
        stock: 12,
        category: rugs._id,
        brand: "FloorEssence",
        images: [
          {
            public_id: "new_1",
            url: "https://via.placeholder.com/300x300?text=New+1",
          },
        ],
        isNew: true,
      },
      {
        name: "New Bookshelf",
        description: "Wooden bookshelf with minimalist design.",
        price: 249.99,
        stock: 7,
        category: storage._id,
        brand: "BookNest",
        images: [
          {
            public_id: "new_2",
            url: "https://via.placeholder.com/300x300?text=New+2",
          },
        ],
        isNew: true,
      },
    ];

    const allProducts = [
      ...carouselProducts,
      ...featuredProducts,
      ...newProducts,
    ];

    await Product.insertMany(allProducts);
    console.log("Dummy products seeded successfully!");
    process.exit();
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedProducts();
