"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const internshipController_js_1 = require("../controllers/internshipController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const router = (0, express_1.Router)();
// Retrieve all internships (open to authenticated users)
router.get('/', authMiddleware_js_1.protect, internshipController_js_1.getInternships);
// Retrieve details for a specific internship
router.get('/:id', authMiddleware_js_1.protect, internshipController_js_1.getInternshipById);
exports.default = router;
