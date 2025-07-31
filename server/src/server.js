import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import orderRoutes from "./routes/order.routes.js";
import cors from "cors";
import logger from "./utils/logger.js"; // Winston logger
import globalErrorHandler from "./middlewares/globalErrorhandler.js";
import AppError from "./utils/appError.js";
import chalk from "chalk";
import wishlistRoutes from "./routes/wishlist.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import addressRoutes from "./routes/address.routes.js";
import contactRoutes from "./routes/contact.routes.js";
dotenv.config();
connectDB();

const app = express();
app.use("/api/v1/webhook", webhookRoutes);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cors());

// Log every request
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  console.log(chalk.blue.bold(`${req.method} ${req.originalUrl}`));
  next();
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/payment", paymentRoutes);
app.use("/api/v1/order", orderRoutes);
app.use("/api/v1/addresses", addressRoutes);
app.use("/api/v1/contact", contactRoutes);
app.use("/api/v1/webhook", webhookRoutes)
// Handle undefined routes
app.all("*", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

// For Vercel deployment
if (process.env.NODE_ENV === 'production') {
  console.log('Running in production mode on Vercel');
} else {
  app.listen(PORT, () => {
    console.log(chalk.green.bold(`Server running on port ${PORT}`));
    logger.info(`Server running on port ${PORT}`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(chalk.red.bold(`Port ${PORT} is already in use`));
      app.listen(PORT + 1, () => {
        console.log(chalk.green.bold(`Server running on port ${PORT + 1}`));
        logger.info(`Server running on port ${PORT + 1}`);
      });
      logger.error(`Port ${PORT} is already in use`);
    }
    console.error(chalk.red.bold(`Error starting server: ${err.message}`));
    logger.error(`Error starting server: ${err.message}`);
  })
}


export default app;
