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

// Unsplash image URLs for products (50 unique images)
const unsplashImages = [
  {
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=300&h=300&fit=crop",
    public_id: "product_1",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1611967164521-abae6afbb093?w=300&h=300&fit=crop",
    public_id: "product_2",
  }, // Chair
  {
    url: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=300&h=300&fit=crop",
    public_id: "product_3",
  }, // Table
  {
    url: "https://images.unsplash.com/photo-1519643381402-8cd0e605f339?w=300&h=300&fit=crop",
    public_id: "product_4",
  }, // Lamp
  {
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9ec?w=300&h=300&fit=crop",
    public_id: "product_5",
  }, // Rug
  {
    url: "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=300&h=300&fit=crop",
    public_id: "product_6",
  }, // Bookshelf
  {
    url: "https://images.unsplash.com/photo-1618221195710-dd2b64383520?w=300&h=300&fit=crop",
    public_id: "product_7",
  }, // Decor
  {
    url: "https://images.unsplash.com/photo-1586023492125-27b2c9051d25?w=300&h=300&fit=crop",
    public_id: "product_8",
  }, // Storage
  {
    url: "https://images.unsplash.com/photo-1615529182904-7c6b8d458b8e?w=300&h=300&fit=crop",
    public_id: "product_9",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1598300048795-5ec36a2ce6cb?w=300&h=300&fit=crop",
    public_id: "product_10",
  }, // Chair
  {
    url: "https://images.unsplash.com/photo-1600585152915-d208bec867a1?w=300&h=300&fit=crop",
    public_id: "product_11",
  }, // Table
  {
    url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=300&h=300&fit=crop",
    public_id: "product_12",
  }, // Lamp
  {
    url: "https://images.unsplash.com/photo-1618219744090-3e4eb1a2bf72?w=300&h=300&fit=crop",
    public_id: "product_13",
  }, // Rug
  {
    url: "https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=300&h=300&fit=crop",
    public_id: "product_14",
  }, // Bookshelf
  {
    url: "https://images.unsplash.com/photo-1617806118233-13d2d6a0a4a7?w=300&h=300&fit=crop",
    public_id: "product_15",
  }, // Decor
  {
    url: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=300&h=300&fit=crop",
    public_id: "product_16",
  }, // Storage
  {
    url: "https://images.unsplash.com/photo-1600585153490-0e6b9c6f1d0a?w=300&h=300&fit=crop",
    public_id: "product_17",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1611967164521-abae6afbb093?w=300&h=300&fit=crop",
    public_id: "product_18",
  }, // Chair
  {
    url: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=300&h=300&fit=crop",
    public_id: "product_19",
  }, // Table
  {
    url: "https://images.unsplash.com/photo-1519643381402-8cd0e605f339?w=300&h=300&fit=crop",
    public_id: "product_20",
  }, // Lamp
  {
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9ec?w=300&h=300&fit=crop",
    public_id: "product_21",
  }, // Rug
  {
    url: "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=300&h=300&fit=crop",
    public_id: "product_22",
  }, // Bookshelf
  {
    url: "https://images.unsplash.com/photo-1618221195710-dd2b64383520?w=300&h=300&fit=crop",
    public_id: "product_23",
  }, // Decor
  {
    url: "https://images.unsplash.com/photo-1586023492125-27b2c9051d25?w=300&h=300&fit=crop",
    public_id: "product_24",
  }, // Storage
  {
    url: "https://images.unsplash.com/photo-1615529182904-7c6b8d458b8e?w=300&h=300&fit=crop",
    public_id: "product_25",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1598300048795-5ec36a2ce6cb?w=300&h=300&fit=crop",
    public_id: "product_26",
  }, // Chair
  {
    url: "https://images.unsplash.com/photo-1600585152915-d208bec867a1?w=300&h=300&fit=crop",
    public_id: "product_27",
  }, // Table
  {
    url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=300&h=300&fit=crop",
    public_id: "product_28",
  }, // Lamp
  {
    url: "https://images.unsplash.com/photo-1618219744090-3e4eb1a2bf72?w=300&h=300&fit=crop",
    public_id: "product_29",
  }, // Rug
  {
    url: "https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=300&h=300&fit=crop",
    public_id: "product_30",
  }, // Bookshelf
  {
    url: "https://images.unsplash.com/photo-1617806118233-13d2d6a0a4a7?w=300&h=300&fit=crop",
    public_id: "product_31",
  }, // Decor
  {
    url: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=300&h=300&fit=crop",
    public_id: "product_32",
  }, // Storage
  {
    url: "https://images.unsplash.com/photo-1600585153490-0e6b9c6f1d0a?w=300&h=300&fit=crop",
    public_id: "product_33",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1611967164521-abae6afbb093?w=300&h=300&fit=crop",
    public_id: "product_34",
  }, // Chair
  {
    url: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=300&h=300&fit=crop",
    public_id: "product_35",
  }, // Table
  {
    url: "https://images.unsplash.com/photo-1519643381402-8cd0e605f339?w=300&h=300&fit=crop",
    public_id: "product_36",
  }, // Lamp
  {
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9ec?w=300&h=300&fit=crop",
    public_id: "product_37",
  }, // Rug
  {
    url: "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=300&h=300&fit=crop",
    public_id: "product_38",
  }, // Bookshelf
  {
    url: "https://images.unsplash.com/photo-1618221195710-dd2b64383520?w=300&h=300&fit=crop",
    public_id: "product_39",
  }, // Decor
  {
    url: "https://images.unsplash.com/photo-1586023492125-27b2c9051d25?w=300&h=300&fit=crop",
    public_id: "product_40",
  }, // Storage
  {
    url: "https://images.unsplash.com/photo-1615529182904-7c6b8d458b8e?w=300&h=300&fit=crop",
    public_id: "product_41",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1598300048795-5ec36a2ce6cb?w=300&h=300&fit=crop",
    public_id: "product_42",
  }, // Chair
  {
    url: "https://images.unsplash.com/photo-1600585152915-d208bec867a1?w=300&h=300&fit=crop",
    public_id: "product_43",
  }, // Table
  {
    url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=300&h=300&fit=crop",
    public_id: "product_44",
  }, // Lamp
  {
    url: "https://images.unsplash.com/photo-1618219744090-3e4eb1a2bf72?w=300&h=300&fit=crop",
    public_id: "product_45",
  }, // Rug
  {
    url: "https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=300&h=300&fit=crop",
    public_id: "product_46",
  }, // Bookshelf
  {
    url: "https://images.unsplash.com/photo-1617806118233-13d2d6a0a4a7?w=300&h=300&fit=crop",
    public_id: "product_47",
  }, // Decor
  {
    url: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=300&h=300&fit=crop",
    public_id: "product_48",
  }, // Storage
  {
    url: "https://images.unsplash.com/photo-1600585153490-0e6b9c6f1d0a?w=300&h=300&fit=crop",
    public_id: "product_49",
  }, // Sofa
  {
    url: "https://images.unsplash.com/photo-1611967164521-abae6afbb093?w=300&h=300&fit=crop",
    public_id: "product_50",
  }, // Chair
];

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

    if (!furniture || !lighting || !decor || !rugs || !storage) {
      console.error("One or more categories not found");
      process.exit(1);
    }

    // Define product templates
    const productTemplates = [
      {
        name: "Modern Sofa",
        description: "Comfortable sofa with sleek design.",
        price: 599.99,
        stock: 10,
        category: furniture._id,
        brand: "ComfortNest",
      },
      {
        name: "Ergonomic Chair",
        description: "Supportive chair for long hours.",
        price: 149.99,
        stock: 15,
        category: furniture._id,
        brand: "DreamChairs",
      },
      {
        name: "Dining Table",
        description: "Elegant wooden dining table.",
        price: 299.99,
        stock: 8,
        category: furniture._id,
        brand: "ElegantHomes",
      },
      {
        name: "Floor Lamp",
        description: "Stylish floor lamp for ambiance.",
        price: 79.99,
        stock: 20,
        category: lighting._id,
        brand: "LightWave",
      },
      {
        name: "Persian Rug",
        description: "Soft rug with intricate patterns.",
        price: 199.99,
        stock: 12,
        category: rugs._id,
        brand: "FloorEssence",
      },
      {
        name: "Bookshelf",
        description: "Minimalist wooden bookshelf.",
        price: 249.99,
        stock: 7,
        category: storage._id,
        brand: "BookNest",
      },
      {
        name: "Wall Art",
        description: "Abstract canvas for home decor.",
        price: 89.99,
        stock: 25,
        category: decor._id,
        brand: "ArtVibe",
      },
      {
        name: "Coffee Table",
        description: "Modern glass coffee table.",
        price: 179.99,
        stock: 10,
        category: furniture._id,
        brand: "ElegantHomes",
      },
      {
        name: "Pendant Light",
        description: "Chic pendant light for kitchens.",
        price: 99.99,
        stock: 18,
        category: lighting._id,
        brand: "LightWave",
      },
      {
        name: "Storage Cabinet",
        description: "Spacious cabinet for organization.",
        price: 349.99,
        stock: 5,
        category: storage._id,
        brand: "BookNest",
      },
    ];

    // Generate 50 products
    const allProducts = [];
    for (let i = 0; i < 50; i++) {
      const template = productTemplates[i % productTemplates.length];
      const isCarousel = i < 10 || (i >= 20 && i < 25); // 15 products
      const isNew = i >= 10 && i < 25; // 15 products
      const isFeatured = i >= 25 && i < 40; // 15 products

      const product = {
        name: `${template.name} ${i + 1}`,
        description: template.description,
        price: template.price + (i % 5) * 10, // Vary price slightly
        stock: template.stock + (i % 3), // Vary stock slightly
        category: template.category,
        brand: template.brand,
        images: [unsplashImages[i]],
        isCarousel: isCarousel,
        isNew: isNew,
        isFeatured: isFeatured,
      };

      allProducts.push(product);
    }

    await Product.insertMany(allProducts);
    console.log("50 dummy products seeded successfully!");
    process.exit();
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedProducts();
