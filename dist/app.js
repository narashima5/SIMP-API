"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const index_js_1 = __importDefault(require("./routes/index.js"));
const errorMiddleware_js_1 = require("./middleware/errorMiddleware.js");
// Load env vars
dotenv_1.default.config();
const app = (0, express_1.default)();
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use('/uploads', express_1.default.static(path_1.default.join(process.cwd(), 'uploads')));
// API Base Route
app.use('/api', index_js_1.default);
// Root Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Internship Tracking System API is healthy' });
});
// Catch-all route
app.use('*', (req, res) => {
    res.status(404).json({ success: false, message: 'Resource not found' });
});
// Central Error Handler
app.use(errorMiddleware_js_1.errorHandler);
exports.default = app;
