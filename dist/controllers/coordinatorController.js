"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitEvaluation = exports.getReports = exports.rejectApplication = exports.approveApplication = exports.getApplications = exports.getDashboard = void 0;
const FacultyCoordinator_js_1 = require("../models/FacultyCoordinator.js");
const Student_js_1 = require("../models/Student.js");
const Application_js_1 = require("../models/Application.js");
const ProgressReport_js_1 = require("../models/ProgressReport.js");
const FileMetadata_js_1 = require("../models/FileMetadata.js");
const notificationController_js_1 = require("./notificationController.js");
/**
 * @desc    View Coordinator Dashboard
 * @route   GET /api/faculty/dashboard
 * @access  Private (Coordinator)
 */
const getDashboard = async (req, res, next) => {
    try {
        const coordinator = await FacultyCoordinator_js_1.FacultyCoordinator.findOne({ user: req.user.id });
        if (!coordinator) {
            res.status(404).json({ success: false, message: 'Faculty profile not found' });
            return;
        }
        // Find assigned students
        const students = await Student_js_1.Student.find({ assignedCoordinator: coordinator._id })
            .populate('user', '-password')
            .populate('currentInternship');
        const studentIds = students.map((s) => s._id);
        // Find pending applications for assigned students
        const pendingApplications = await Application_js_1.Application.find({
            student: { $in: studentIds },
            status: 'pending',
        }).populate('student').populate('internship');
        // Find pending log sheets for assigned students
        const pendingReports = await ProgressReport_js_1.ProgressReport.find({
            student: { $in: studentIds },
            status: 'pending',
        }).populate('student').populate('internship');
        // Stats aggregation
        const stats = {
            assignedStudentsCount: students.length,
            pendingApprovalsCount: pendingApplications.length + pendingReports.length,
            placedCount: students.filter((s) => s.placementStatus === 'placed' || s.placementStatus === 'completed').length,
            completedCount: students.filter((s) => s.placementStatus === 'completed').length,
        };
        res.status(200).json({
            success: true,
            data: {
                stats,
                students,
                pendingApplications,
                pendingReports,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDashboard = getDashboard;
/**
 * @desc    View Internship Applications
 * @route   GET /api/faculty/applications
 * @access  Private (Coordinator)
 */
const getApplications = async (req, res, next) => {
    try {
        const coordinator = await FacultyCoordinator_js_1.FacultyCoordinator.findOne({ user: req.user.id });
        if (!coordinator) {
            res.status(404).json({ success: false, message: 'Faculty profile not found' });
            return;
        }
        const students = await Student_js_1.Student.find({ assignedCoordinator: coordinator._id });
        const studentIds = students.map((s) => s._id);
        const applications = await Application_js_1.Application.find({ student: { $in: studentIds } })
            .populate('student')
            .populate({
            path: 'internship',
            populate: { path: 'organization', select: 'name industry' },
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
 * @desc    Approve Application
 * @route   PUT /api/faculty/application/:id/approve
 * @access  Private (Coordinator)
 */
const approveApplication = async (req, res, next) => {
    try {
        const { id } = req.params;
        const application = await Application_js_1.Application.findById(id).populate('internship');
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        application.status = 'shortlisted';
        application.reviewedDate = new Date();
        await application.save();
        // Notify student
        const student = await Student_js_1.Student.findById(application.student);
        const internshipTitle = application.internship?.title || 'Internship';
        if (student) {
            await (0, notificationController_js_1.createNotification)(student.user, 'success', 'Application Shortlisted', `Your application for the ${internshipTitle} role has been approved by your coordinator and forwarded to the organization.`);
        }
        res.status(200).json({
            success: true,
            message: 'Application approved and forwarded to organization successfully',
            data: application,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.approveApplication = approveApplication;
/**
 * @desc    Reject Application
 * @route   PUT /api/faculty/application/:id/reject
 * @access  Private (Coordinator)
 */
const rejectApplication = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { feedback } = req.body;
        const application = await Application_js_1.Application.findById(id).populate('internship');
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        application.status = 'rejected';
        application.feedback = feedback || 'Does not meet prerequisites.';
        application.reviewedDate = new Date();
        await application.save();
        // Check if student has other applications, if not reset status
        const student = await Student_js_1.Student.findById(application.student);
        if (student && student.placementStatus === 'applied') {
            const activeAppsCount = await Application_js_1.Application.countDocuments({
                student: student._id,
                status: { $in: ['pending', 'shortlisted'] },
            });
            if (activeAppsCount === 0) {
                student.placementStatus = 'unplaced';
                await student.save();
            }
        }
        // Notify student
        const internshipTitle = application.internship?.title || 'Internship';
        if (student) {
            await (0, notificationController_js_1.createNotification)(student.user, 'error', 'Application Rejected', `Your application for the ${internshipTitle} role was rejected by your coordinator. Feedback: ${application.feedback}`);
        }
        res.status(200).json({
            success: true,
            message: 'Application rejected successfully',
            data: application,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.rejectApplication = rejectApplication;
/**
 * @desc    Monitor Student progress reports
 * @route   GET /api/faculty/reports
 * @access  Private (Coordinator)
 */
const getReports = async (req, res, next) => {
    try {
        const coordinator = await FacultyCoordinator_js_1.FacultyCoordinator.findOne({ user: req.user.id });
        if (!coordinator) {
            res.status(404).json({ success: false, message: 'Faculty profile not found' });
            return;
        }
        const students = await Student_js_1.Student.find({ assignedCoordinator: coordinator._id });
        const studentIds = students.map((s) => s._id);
        // Get weekly reports with populated student & internship data
        const reports = await ProgressReport_js_1.ProgressReport.find({ student: { $in: studentIds } })
            .populate('student')
            .populate('internship')
            .sort({ weekNumber: -1 });
        // Fetch upload documents metadata for these students
        const documents = await FileMetadata_js_1.FileMetadata.find({ user: { $in: students.map((s) => s.user) } })
            .populate('user', 'name email');
        res.status(200).json({
            success: true,
            data: {
                reports,
                documents,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getReports = getReports;
/**
 * @desc    Submit report evaluation / comment
 * @route   POST /api/faculty/evaluation
 * @access  Private (Coordinator)
 */
const submitEvaluation = async (req, res, next) => {
    try {
        const { reportId, status, comments, isFinal, studentId } = req.body;
        if (isFinal && studentId) {
            // Mark entire internship as completed
            const student = await Student_js_1.Student.findById(studentId);
            if (!student) {
                res.status(404).json({ success: false, message: 'Student profile not found' });
                return;
            }
            student.placementStatus = 'completed';
            await student.save();
            // Trigger notification
            await (0, notificationController_js_1.createNotification)(student.user, 'success', 'Final Evaluation Completed', 'Your coordinator has completed your final evaluation. The internship is officially marked as completed!');
            res.status(200).json({
                success: true,
                message: 'Internship marked as completed successfully',
                data: student,
            });
            return;
        }
        if (!reportId) {
            res.status(400).json({ success: false, message: 'Report ID is required' });
            return;
        }
        const report = await ProgressReport_js_1.ProgressReport.findById(reportId);
        if (!report) {
            res.status(404).json({ success: false, message: 'Progress report not found' });
            return;
        }
        report.status = status || 'approved';
        report.comments = comments || 'Approved.';
        await report.save();
        // Trigger notification
        const student = await Student_js_1.Student.findById(report.student);
        if (student) {
            await (0, notificationController_js_1.createNotification)(student.user, report.status === 'approved' ? 'success' : 'warning', 'Weekly Report Evaluated', `Your progress report for Week ${report.weekNumber} has been ${report.status} by the coordinator.`);
        }
        res.status(200).json({
            success: true,
            message: `Weekly report evaluated successfully. Status: ${report.status}`,
            data: report,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.submitEvaluation = submitEvaluation;
