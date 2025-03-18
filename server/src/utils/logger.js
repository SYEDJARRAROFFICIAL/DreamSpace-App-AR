import { createLogger, format, transports } from "winston";
const { combine, timestamp, json, printf, errors } = format;
import DailyRotateFile from "winston-daily-rotate-file";
import chalk from "chalk";

const logColors = {
  error: chalk.red.bold,
  warn: chalk.yellow.bold,
  info: chalk.blue.bold,
  debug: chalk.green.bold,
};
const consoleFormat = printf(({ level, message, timestamp, stack }) => {
  const colorLevels = logColors[level]
    ? logColors[level](`${level.toUpperCase()}`)
    : `${level.toUpperCase()}`;
  return `${chalk.gray(timestamp)} [${colorLevels}]: ${stack || message}`;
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
      format: consoleFormat,
    }),
    new DailyRotateFile({
      filename: "logs/app-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "7d",
      level: "info",
    }),
    new DailyRotateFile({
      filename: "logs/error-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "7d",
      level: "error",
    }),
  ],
});

export default logger;
