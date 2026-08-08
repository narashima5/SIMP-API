"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Internship = void 0;
const mongoose_1 = require("mongoose");
const InternshipSchema = new mongoose_1.Schema({
    organization: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Organization',
        required: [true, 'Organization reference is required'],
    },
    title: {
        type: String,
        required: [true, 'Internship title is required'],
        trim: true,
    },
    description: {
        type: String,
        required: [true, 'Internship description is required'],
    },
    skillsRequired: {
        type: [String],
        default: [],
    },
    durationWeeks: {
        type: Number,
        required: [true, 'Duration in weeks is required'],
        min: [1, 'Duration must be at least 1 week'],
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
    },
    stipend: {
        type: Number,
        required: [true, 'Stipend value is required (enter 0 if unpaid)'],
        min: [0, 'Stipend cannot be negative'],
    },
    status: {
        type: String,
        enum: ['draft', 'open', 'filled', 'closed'],
        default: 'open',
    },
    applicantsCount: {
        type: Number,
        default: 0,
    },
    internshipType: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Contract', 'Temporary'],
        default: 'Full-time',
    },
    startDate: {
        type: Date,
    },
    endDate: {
        type: Date,
    },
    openingsCount: {
        type: Number,
        default: 1,
    },
    applicationDeadline: {
        type: Date,
    },
}, {
    timestamps: true,
});
exports.Internship = (0, mongoose_1.model)('Internship', InternshipSchema);
