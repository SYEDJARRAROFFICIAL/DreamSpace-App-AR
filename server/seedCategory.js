// seedCategories.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import Category from "./src/models/category.model.js";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("Connection failed:", err);
    process.exit(1);
  }
};

const seedCategories = async () => {
  await connectDB();

  try {
    await Category.deleteMany();

    const categories = [
      { name: "Furniture", slug: "furniture" },
      { name: "Lighting", slug: "lighting" },
      { name: "Decor", slug: "decor" },
      { name: "Rugs", slug: "rugs" },
      { name: "Storage", slug: "storage" },
    ];

    const createdCategories = await Category.insertMany(categories);
    console.log("Categories seeded!");
    console.table(
      createdCategories.map((cat) => ({
        name: cat.name,
        id: cat._id,
      }))
    );

    process.exit();
  } catch (err) {
    console.error("Seeding categories failed:", err);
    process.exit(1);
  }
};

seedCategories();
