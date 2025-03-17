import { createLogger, format, transports } from "winston";
const { combine, timestamp, json, colorize, printf, errors } = format;

const consoleFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }),
    json()
  ),
  transports: [
    new transports.Console({
      format: combine(colorize(), consoleFormat), // Colorized logs for console
    }),
    new transports.File({ filename: "logs/app.log", level: "info" }), // Info logs
    new transports.File({ filename: "logs/error.log", level: "error" }), // Separate error logs
  ],
});

export default logger;
