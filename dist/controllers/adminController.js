"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateReports = exports.getApplications = exports.moderateInternship = exports.getInternships = exports.deleteUser = exports.getUsers = void 0;
const User_js_1 = require("../models/User.js");
const Student_js_1 = require("../models/Student.js");
const FacultyCoordinator_js_1 = require("../models/FacultyCoordinator.js");
const Organization_js_1 = require("../models/Organization.js");
const Internship_js_1 = require("../models/Internship.js");
const Application_js_1 = require("../models/Application.js");
/**
 * @desc    Get all users list with profile details
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getUsers = async (req, res, next) => {
    try {
        const { role, search } = req.query;
        const query = {};
        if (role)
            query.role = role;
        if (search)
            query.email = { $regex: search, $options: 'i' };
        const users = await User_js_1.User.find(query).sort({ createdAt: -1 });
        const data = [];
        for (const u of users) {
            let details = null;
            if (u.role === 'student') {
                details = await Student_js_1.Student.findOne({ user: u._id });
            }
            else if (u.role === 'coordinator') {
                details = await FacultyCoordinator_js_1.FacultyCoordinator.findOne({ user: u._id });
            }
            else if (u.role === 'organization') {
                details = await Organization_js_1.Organization.findOne({ user: u._id });
            }
            data.push({
                id: u._id,
                email: u.email,
                role: u.role,
                isActive: u.isActive,
                isVerified: u.isVerified,
                name: details?.name || 'N/A',
                createdAt: u.createdAt,
                details,
            });
        }
        res.status(200).json({
            success: true,
            data,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getUsers = getUsers;
/**
 * @desc    Deactivate / Toggle user activation status
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin)
 */
const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userToToggle = await User_js_1.User.findById(id);
        if (!userToToggle) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        // Toggle active status
        userToToggle.isActive = !userToToggle.isActive;
        await userToToggle.save();
        res.status(200).json({
            success: true,
            message: `User activation status toggled to ${userToToggle.isActive ? 'active' : 'suspended'}.`,
            data: userToToggle,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteUser = deleteUser;
/**
 * @desc    Manage/View all internships
 * @route   GET /api/admin/internships
 * @access  Private (Admin)
 */
const getInternships = async (req, res, next) => {
    try {
        const internships = await Internship_js_1.Internship.find()
            .populate('organization', 'name industry website')
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: internships,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getInternships = getInternships;
/**
 * @desc    Approve / Moderate Internship status
 * @route   PUT /api/admin/internships/:id/status
 * @access  Private (Admin)
 */
const moderateInternship = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'open', 'closed', etc.
        const internship = await Internship_js_1.Internship.findById(id);
        if (!internship) {
            res.status(404).json({ success: false, message: 'Internship not found' });
            return;
        }
        if (status !== undefined) {
            internship.status = status;
            await internship.save();
        }
        res.status(200).json({
            success: true,
            message: `Internship status updated to '${internship.status}'`,
            data: internship,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.moderateInternship = moderateInternship;
/**
 * @desc    Get all applications (Application Monitoring)
 * @route   GET /api/admin/applications
 * @access  Private (Admin)
 */
const getApplications = async (req, res, next) => {
    try {
        const { status } = req.query;
        const query = {};
        if (status)
            query.status = status;
        const applications = await Application_js_1.Application.find(query)
            .populate({
            path: 'student',
            populate: { path: 'user', select: 'email' },
        })
            .populate({
            path: 'internship',
            populate: { path: 'organization', select: 'name' },
        })
            .sort({ appliedDate: -1 });
        res.status(200).json({
            success: true,
            data: applications,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getApplications = getApplications;
/**
 * @desc    Generate system placement and audit reports
 * @route   GET /api/admin/reports
 * @access  Private (Admin)
 */
const generateReports = async (req, res, next) => {
    try {
        const totalStudents = await Student_js_1.Student.countDocuments();
        const placedStudents = await Student_js_1.Student.countDocuments({ placementStatus: 'placed' });
        const completedStudents = await Student_js_1.Student.countDocuments({ placementStatus: 'completed' });
        const totalCoordinators = await FacultyCoordinator_js_1.FacultyCoordinator.countDocuments();
        const totalOrgs = await Organization_js_1.Organization.countDocuments();
        const totalInternships = await Internship_js_1.Internship.countDocuments();
        const totalApplications = await Application_js_1.Application.countDocuments();
        const placementRate = totalStudents > 0 ? `${((placedStudents / totalStudents) * 100).toFixed(1)}%` : '0%';
        res.status(200).json({
            success: true,
            data: {
                totalStudents,
                placedStudents,
                completedStudents,
                totalCoordinators,
                totalOrgs,
                totalInternships,
                totalApplications,
                placementRate,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.generateReports = generateReports;
