"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Feedback = void 0;
const mongoose_1 = require("mongoose");
const FeedbackSchema = new mongoose_1.Schema({
    internship: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Internship',
        required: [true, 'Internship reference is required'],
    },
    student: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, 'Student reference is required'],
    },
    submittedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Submitter reference is required'],
    },
    targetRole: {
        type: String,
        enum: ['student', 'organization'],
        required: [true, 'Target role is required'],
    },
    rating: {
        type: Number,
        required: [true, 'Rating is required'],
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5'],
    },
    comments: {
        type: String,
        required: [true, 'Comments are required'],
        trim: true,
    },
}, {
    timestamps: true,
});
exports.Feedback = (0, mongoose_1.model)('Feedback', FeedbackSchema);
