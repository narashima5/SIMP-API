"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refresh = exports.logout = exports.login = exports.register = void 0;
const authService_js_1 = require("../services/authService.js");
/**
 * @desc    Register user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
    try {
        const result = await authService_js_1.AuthService.register(req.body);
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: result
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message || 'Registration failed'
        });
    }
};
exports.register = register;
/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService_js_1.AuthService.login(email, password);
        res.status(200).json({
            success: true,
            ...result
        });
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: error.message || 'Authentication failed'
        });
    }
};
exports.login = login;
/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res, next) => {
    try {
        // In a stateless JWT system, logout is mostly handled by client (clearing token).
        // Here we can simply acknowledge and return success.
        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.logout = logout;
/**
 * @desc    Refresh Token
 * @route   POST /api/auth/refresh
 * @access  Public
 */
const refresh = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json({ success: false, message: 'Refresh token is required' });
            return;
        }
        const result = await authService_js_1.AuthService.refresh(refreshToken);
        res.status(200).json({
            success: true,
            ...result
        });
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: error.message || 'Token refresh failed'
        });
    }
};
exports.refresh = refresh;
