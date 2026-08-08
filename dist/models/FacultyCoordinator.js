"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacultyCoordinator = void 0;
const mongoose_1 = require("mongoose");
const FacultyCoordinatorSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
        unique: true,
    },
    name: {
        type: String,
        required: [true, 'Coordinator name is required'],
        trim: true,
    },
    employeeId: {
        type: String,
        required: [true, 'Employee ID is required'],
        unique: true,
        trim: true,
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true,
    },
    designation: {
        type: String,
        required: [true, 'Designation is required'],
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    assignedStudents: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Student',
        },
    ],
}, {
    timestamps: true,
});
exports.FacultyCoordinator = (0, mongoose_1.model)('FacultyCoordinator', FacultyCoordinatorSchema);
