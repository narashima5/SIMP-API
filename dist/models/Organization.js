"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Organization = void 0;
const mongoose_1 = require("mongoose");
const OrganizationSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
        unique: true,
    },
    name: {
        type: String,
        required: [true, 'Organization name is required'],
        trim: true,
    },
    industry: {
        type: String,
        required: [true, 'Industry type is required'],
        trim: true,
    },
    website: {
        type: String,
        trim: true,
    },
    address: {
        type: String,
        trim: true,
    },
    description: {
        type: String,
        maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    contactPerson: {
        name: {
            type: String,
            required: [true, 'Contact person name is required'],
            trim: true,
        },
        designation: {
            type: String,
            required: [true, 'Contact person designation is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Contact person email is required'],
            trim: true,
            lowercase: true,
        },
        phone: {
            type: String,
            required: [true, 'Contact person phone number is required'],
            trim: true,
        },
    },
}, {
    timestamps: true,
});
exports.Organization = (0, mongoose_1.model)('Organization', OrganizationSchema);
