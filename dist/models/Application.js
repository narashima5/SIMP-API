"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Application = void 0;
const mongoose_1 = require("mongoose");
const ApplicationSchema = new mongoose_1.Schema({
    student: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, 'Student reference is required'],
    },
    internship: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Internship',
        required: [true, 'Internship reference is required'],
    },
    status: {
        type: String,
        enum: ['pending', 'shortlisted', 'accepted', 'rejected'],
        default: 'pending',
    },
    coverLetter: {
        type: String,
        maxlength: [1000, 'Cover letter cannot exceed 1000 characters'],
    },
    resumeUrlOverride: {
        type: String,
        trim: true,
    },
    appliedDate: {
        type: Date,
        default: Date.now,
    },
    reviewedDate: {
        type: Date,
    },
    feedback: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});
// Prevent double application to the same internship
ApplicationSchema.index({ student: 1, internship: 1 }, { unique: true });
exports.Application = (0, mongoose_1.model)('Application', ApplicationSchema);
