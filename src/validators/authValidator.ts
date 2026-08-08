import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

const validateResult = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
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

export const registerValidator = [
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .isIn(['student', 'coordinator', 'organization', 'admin'])
    .withMessage('Invalid user role'),
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim(),
  body('studentId')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Student ID/Roll number is required for students')
    .trim(),
  body('department')
    .if(body('role').isIn(['student', 'coordinator']))
    .notEmpty()
    .withMessage('Department is required for students and faculty')
    .trim(),
  body('employeeId')
    .if(body('role').equals('coordinator'))
    .notEmpty()
    .withMessage('Employee ID is required for coordinators')
    .trim(),
  body('designation')
    .if(body('role').equals('coordinator'))
    .notEmpty()
    .withMessage('Designation is required for coordinators')
    .trim(),
  body('companyName')
    .if(body('role').equals('organization'))
    .notEmpty()
    .withMessage('Company name is required for organizations')
    .trim(),
  body('industry')
    .if(body('role').equals('organization'))
    .notEmpty()
    .withMessage('Industry is required for organizations')
    .trim(),
  validateResult
];

export const loginValidator = [
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validateResult
];
