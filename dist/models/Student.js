"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Student = void 0;
const mongoose_1 = require("mongoose");
const StudentSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
        unique: true,
    },
    name: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true,
    },
    studentId: {
        type: String,
        required: [true, 'Student ID/Roll Number is required'],
        unique: true,
        trim: true,
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    cgpa: {
        type: Number,
        min: [0, 'CGPA cannot be less than 0'],
        max: [10, 'CGPA cannot exceed 10'],
    },
    skills: {
        type: [String],
        default: [],
    },
    resumeUrl: {
        type: String,
        trim: true,
    },
    bio: {
        type: String,
        maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    assignedCoordinator: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'FacultyCoordinator',
    },
    currentInternship: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Internship',
    },
    placementStatus: {
        type: String,
        enum: ['unplaced', 'applied', 'placed', 'completed'],
        default: 'unplaced',
    },
}, {
    timestamps: true,
});
exports.Student = (0, mongoose_1.model)('Student', StudentSchema);
