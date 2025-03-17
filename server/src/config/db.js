import mongoose from "mongoose";
import chalk from "chalk";
import logger from "../utils/logger.js"; //

const connectDB = async () => {
  try {
    console.log(chalk.yellow.bold("Connecting to MongoDB..."));

    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(
      chalk.green.bold(`MongoDB Connected at HOST: ${conn.connection.host}`)
    );

    // Log with Winston for structured logging
    logger.info(`MongoDB Connected at ${conn.connection.host}`);
  } catch (error) {
    console.log(chalk.red.bold("❌ Error Connecting to MongoDB!"));
    logger.error(`MongoDB Connection Error: ${error.message}`);

    process.exit(1); // Exit process if connection fails
  }
};

export default connectDB;
