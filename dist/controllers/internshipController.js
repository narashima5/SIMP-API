"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInternshipById = exports.getInternships = void 0;
const Internship_js_1 = require("../models/Internship.js");
/**
 * @desc    Get all internships (with search & filters)
 * @route   GET /api/internships
 * @access  Public / Private
 */
const getInternships = async (req, res, next) => {
    try {
        const { search, location, status } = req.query;
        const query = {};
        // Only show open internships by default for students
        if (status) {
            query.status = status;
        }
        else {
            query.status = 'open';
        }
        if (location) {
            query.location = location;
        }
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }
        const internships = await Internship_js_1.Internship.find(query)
            .populate('organization', 'name industry website contactEmail logo')
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: internships.length,
            data: internships,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getInternships = getInternships;
/**
 * @desc    Get internship by ID
 * @route   GET /api/internships/:id
 * @access  Public / Private
 */
const getInternshipById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const internship = await Internship_js_1.Internship.findById(id).populate('organization', 'name industry website contactEmail logo');
        if (!internship) {
            res.status(404).json({ success: false, message: 'Internship listing not found' });
            return;
        }
        res.status(200).json({
            success: true,
            data: internship,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getInternshipById = getInternshipById;
