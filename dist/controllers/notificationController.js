"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotification = exports.markAllRead = exports.markRead = exports.getNotifications = void 0;
const Notification_js_1 = require("../models/Notification.js");
/**
 * @desc    Get user notifications
 * @route   GET /api/notifications
 * @access  Private
 */
const getNotifications = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }
        const notifications = await Notification_js_1.Notification.find({ user: userId }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: notifications,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getNotifications = getNotifications;
/**
 * @desc    Mark notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Private
 */
const markRead = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const notificationId = req.params.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }
        const notification = await Notification_js_1.Notification.findOne({ _id: notificationId, user: userId });
        if (!notification) {
            res.status(404).json({ success: false, message: 'Notification not found' });
            return;
        }
        notification.isRead = true;
        await notification.save();
        res.status(200).json({
            success: true,
            message: 'Notification marked as read',
            data: notification,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markRead = markRead;
/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
const markAllRead = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }
        await Notification_js_1.Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
        res.status(200).json({
            success: true,
            message: 'All notifications marked as read',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markAllRead = markAllRead;
/**
 * Helper function to trigger a notification from any controller
 */
const createNotification = async (userId, type, title, message) => {
    try {
        await Notification_js_1.Notification.create({
            user: userId,
            type,
            title,
            message,
            isRead: false,
        });
    }
    catch (err) {
        console.error('Error creating notification:', err);
    }
};
exports.createNotification = createNotification;
