"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressReport = void 0;
const mongoose_1 = require("mongoose");
const ProgressReportSchema = new mongoose_1.Schema({
    student: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, 'Student reference is required'],
    },
    coordinator: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'FacultyCoordinator',
        required: [true, 'Coordinator reference is required'],
    },
    internship: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Internship',
        required: [true, 'Internship reference is required'],
    },
    weekNumber: {
        type: Number,
        required: [true, 'Week number is required'],
        min: [1, 'Week number must be at least 1'],
    },
    startDate: {
        type: Date,
        required: [true, 'Start date is required'],
    },
    endDate: {
        type: Date,
        required: [true, 'End date is required'],
    },
    tasksCompleted: {
        type: String,
        required: [true, 'Tasks completed description is required'],
    },
    challengesFaced: {
        type: String,
    },
    hoursLogged: {
        type: Number,
        required: [true, 'Hours logged is required'],
        min: [0, 'Hours logged cannot be negative'],
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    comments: {
        type: String,
        trim: true,
    },
    submissionDate: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
// Unique report per student per week
ProgressReportSchema.index({ student: 1, weekNumber: 1 }, { unique: true });
exports.ProgressReport = (0, mongoose_1.model)('ProgressReport', ProgressReportSchema);
