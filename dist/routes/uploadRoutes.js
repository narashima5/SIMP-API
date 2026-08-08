"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const uploadMiddleware_js_1 = require("../middleware/uploadMiddleware.js");
const FileMetadata_js_1 = require("../models/FileMetadata.js");
const Student_js_1 = require("../models/Student.js");
const router = (0, express_1.Router)();
router.post('/', authMiddleware_js_1.protect, uploadMiddleware_js_1.upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, message: 'Please upload a file' });
            return;
        }
        const { category } = req.body;
        if (!category || !['resume', 'offer_letter', 'completion_certificate'].includes(category)) {
            res.status(400).json({ success: false, message: 'Invalid or missing file category' });
            return;
        }
        const fileUrl = `/uploads/${req.file.filename}`;
        // Create file metadata record
        const metadata = await FileMetadata_js_1.FileMetadata.create({
            user: req.user.id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            category,
            url: fileUrl,
        });
        // If student, let's update their model fields accordingly
        if (req.user.role === 'student') {
            const student = await Student_js_1.Student.findOne({ user: req.user.id });
            if (student) {
                if (category === 'resume') {
                    student.resumeUrl = fileUrl;
                    await student.save();
                }
                // Offer Letter or Completion Certificate can also be updated on the student schema if fields existed, 
                // but since we only have resumeUrl on the model, we track offer letter and completion certificate 
                // via FileMetadata queries in dashboards.
            }
        }
        res.status(201).json({
            success: true,
            message: 'File uploaded successfully',
            data: metadata,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'File upload failed',
        });
    }
});
exports.default = router;
