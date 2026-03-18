// ─────────────────────────────────────────
//  DAY 3 — Winston Logger
// ─────────────────────────────────────────
const { createLogger, format, transports } = require('winston');
const { combine, timestamp, printf, colorize, errors } = format;

const isDev = process.env.NODE_ENV !== 'production';

// Custom log line format
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const logger = createLogger({
  level: isDev ? 'debug' : 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }), // captures stack trace on Error objects
    isDev ? colorize() : format.uncolorize(),
    logFormat
  ),
  transports: [
    // Console – always on
    new transports.Console(),

    // Persist all info+ logs
    new transports.File({
      filename: 'logs/app.log',
      maxsize: 5 * 1024 * 1024, // 5 MB
      maxFiles: 5,
    }),

    // Persist error-only logs
    new transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

module.exports = logger;
