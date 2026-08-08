"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = __importDefault(require("./app.js"));
const db_js_1 = require("./config/db.js");
const logger_js_1 = require("./utils/logger.js");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    // Connect to Database
    await (0, db_js_1.connectDB)();
    // Listen
    const server = app_js_1.default.listen(PORT, () => {
        logger_js_1.logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
        logger_js_1.logger.error(`Error: ${err?.message}`);
        // Close server & exit process
        server.close(() => process.exit(1));
    });
};
startServer();
