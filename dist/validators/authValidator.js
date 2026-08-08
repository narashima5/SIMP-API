"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginValidator = exports.registerValidator = void 0;
const express_validator_1 = require("express-validator");
const validateResult = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            errors: errors.array().map((err) => ({
                field: err.type === 'field' ? err.path : '',
                message: err.msg
            }))
        });
        return;
    }
    next();
};
exports.registerValidator = [
    (0, express_validator_1.body)('email')
        .isEmail()
        .withMessage('Please enter a valid email address')
        .normalizeEmail(),
    (0, express_validator_1.body)('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    (0, express_validator_1.body)('role')
        .isIn(['student', 'coordinator', 'organization', 'admin'])
        .withMessage('Invalid user role'),
    (0, express_validator_1.body)('name')
        .notEmpty()
        .withMessage('Name is required')
        .trim(),
    (0, express_validator_1.body)('studentId')
        .if((0, express_validator_1.body)('role').equals('student'))
        .notEmpty()
        .withMessage('Student ID/Roll number is required for students')
        .trim(),
    (0, express_validator_1.body)('department')
        .if((0, express_validator_1.body)('role').isIn(['student', 'coordinator']))
        .notEmpty()
        .withMessage('Department is required for students and faculty')
        .trim(),
    (0, express_validator_1.body)('employeeId')
        .if((0, express_validator_1.body)('role').equals('coordinator'))
        .notEmpty()
        .withMessage('Employee ID is required for coordinators')
        .trim(),
    (0, express_validator_1.body)('designation')
        .if((0, express_validator_1.body)('role').equals('coordinator'))
        .notEmpty()
        .withMessage('Designation is required for coordinators')
        .trim(),
    (0, express_validator_1.body)('companyName')
        .if((0, express_validator_1.body)('role').equals('organization'))
        .notEmpty()
        .withMessage('Company name is required for organizations')
        .trim(),
    (0, express_validator_1.body)('industry')
        .if((0, express_validator_1.body)('role').equals('organization'))
        .notEmpty()
        .withMessage('Industry is required for organizations')
        .trim(),
    validateResult
];
exports.loginValidator = [
    (0, express_validator_1.body)('email')
        .isEmail()
        .withMessage('Please enter a valid email address')
        .normalizeEmail(),
    (0, express_validator_1.body)('password')
        .notEmpty()
        .withMessage('Password is required'),
    validateResult
];
