import logger from "./utils/logger.js";
import express from "express";

const app = express();

logger.info("Server started successfully!");
logger.warn("This is a warning message.");
logger.error("Something went wrong!", new Error("Test error"));

app.use((req, res, next) => {
  logger.http(`${req.method} ${req.url}`);
  next();
});
