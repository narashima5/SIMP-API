"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileMetadata = void 0;
const mongoose_1 = require("mongoose");
const FileMetadataSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
    },
    filename: {
        type: String,
        required: [true, 'Filename is required'],
    },
    originalName: {
        type: String,
        required: [true, 'Original name is required'],
    },
    mimetype: {
        type: String,
        required: [true, 'Mimetype is required'],
    },
    size: {
        type: Number,
        required: [true, 'File size is required'],
    },
    category: {
        type: String,
        enum: ['resume', 'offer_letter', 'completion_certificate'],
        required: [true, 'Category is required'],
    },
    url: {
        type: String,
        required: [true, 'URL is required'],
    },
}, {
    timestamps: true,
});
exports.FileMetadata = (0, mongoose_1.model)('FileMetadata', FileMetadataSchema);
