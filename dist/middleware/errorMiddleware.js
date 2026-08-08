"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    // Log to console for dev environment
    console.error(err);
    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        res.status(404).json({ success: false, message: 'Resource not found' });
        return;
    }
    // Mongoose duplicate key
    if (err.code === 11000) {
        res.status(400).json({ success: false, message: 'Duplicate field value entered' });
        return;
    }
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        res.status(400).json({ success: false, message: err.message });
        return;
    }
    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Server Error',
    });
};
exports.errorHandler = errorHandler;
