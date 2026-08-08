"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitFeedback = exports.selectCandidate = exports.getApplicants = exports.getMyInternships = exports.deleteInternship = exports.editInternship = exports.createInternship = exports.getDashboardStats = void 0;
const Organization_js_1 = require("../models/Organization.js");
const Internship_js_1 = require("../models/Internship.js");
const Application_js_1 = require("../models/Application.js");
const Student_js_1 = require("../models/Student.js");
const Feedback_js_1 = require("../models/Feedback.js");
const notificationController_js_1 = require("./notificationController.js");
/**
 * @desc    Get Organization Dashboard stats
 * @route   GET /api/org/dashboard
 * @access  Private (Organization)
 */
const getDashboardStats = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const internships = await Internship_js_1.Internship.find({ organization: org._id });
        const internshipIds = internships.map((i) => i._id);
        const totalPostings = internships.length;
        const totalApplicants = await Application_js_1.Application.countDocuments({ internship: { $in: internshipIds } });
        const selectedStudents = await Application_js_1.Application.countDocuments({ internship: { $in: internshipIds }, status: 'accepted' });
        const pendingApplications = await Application_js_1.Application.countDocuments({ internship: { $in: internshipIds }, status: 'shortlisted' });
        // An active intern is a student placed at one of our internships whose status is 'placed'
        const activeInterns = await Student_js_1.Student.find({
            currentInternship: { $in: internshipIds },
            placementStatus: 'placed',
        }).populate('currentInternship');
        res.status(200).json({
            success: true,
            data: {
                totalPostings,
                totalApplicants,
                selectedStudents,
                pendingApplications,
                activeInternsCount: activeInterns.length,
                activeInterns,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDashboardStats = getDashboardStats;
/**
 * @desc    Create Internship
 * @route   POST /api/org/internships
 * @access  Private (Organization)
 */
const createInternship = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const { title, description, skillsRequired, durationWeeks, location, stipend, internshipType, startDate, endDate, openingsCount, applicationDeadline, } = req.body;
        const internship = await Internship_js_1.Internship.create({
            organization: org._id,
            title,
            description,
            skillsRequired: skillsRequired || [],
            durationWeeks,
            location,
            stipend,
            internshipType: internshipType || 'Full-time',
            startDate,
            endDate,
            openingsCount: openingsCount || 1,
            applicationDeadline,
            status: 'open',
        });
        res.status(201).json({
            success: true,
            message: 'Internship posting created successfully',
            data: internship,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createInternship = createInternship;
/**
 * @desc    Edit Internship
 * @route   PUT /api/org/internships/:id
 * @access  Private (Organization)
 */
const editInternship = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const internship = await Internship_js_1.Internship.findOne({ _id: req.params.id, organization: org._id });
        if (!internship) {
            res.status(404).json({ success: false, message: 'Internship not found or unauthorized' });
            return;
        }
        const { title, description, skillsRequired, durationWeeks, location, stipend, internshipType, startDate, endDate, openingsCount, applicationDeadline, status, } = req.body;
        if (title !== undefined)
            internship.title = title;
        if (description !== undefined)
            internship.description = description;
        if (skillsRequired !== undefined)
            internship.skillsRequired = skillsRequired;
        if (durationWeeks !== undefined)
            internship.durationWeeks = durationWeeks;
        if (location !== undefined)
            internship.location = location;
        if (stipend !== undefined)
            internship.stipend = stipend;
        if (internshipType !== undefined)
            internship.internshipType = internshipType;
        if (startDate !== undefined)
            internship.startDate = startDate;
        if (endDate !== undefined)
            internship.endDate = endDate;
        if (openingsCount !== undefined)
            internship.openingsCount = openingsCount;
        if (applicationDeadline !== undefined)
            internship.applicationDeadline = applicationDeadline;
        if (status !== undefined)
            internship.status = status;
        await internship.save();
        res.status(200).json({
            success: true,
            message: 'Internship updated successfully',
            data: internship,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.editInternship = editInternship;
/**
 * @desc    Delete/Close Internship
 * @route   DELETE /api/org/internships/:id
 * @access  Private (Organization)
 */
const deleteInternship = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const internship = await Internship_js_1.Internship.findOne({ _id: req.params.id, organization: org._id });
        if (!internship) {
            res.status(404).json({ success: false, message: 'Internship not found or unauthorized' });
            return;
        }
        internship.status = 'closed';
        await internship.save();
        res.status(200).json({
            success: true,
            message: 'Internship closed successfully',
            data: internship,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteInternship = deleteInternship;
/**
 * @desc    View Organization's own Internship listings
 * @route   GET /api/org/internships
 * @access  Private (Organization)
 */
const getMyInternships = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const internships = await Internship_js_1.Internship.find({ organization: org._id }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: internships,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyInternships = getMyInternships;
/**
 * @desc    View Applicants (only coordinator-approved/shortlisted)
 * @route   GET /api/org/applicants
 * @access  Private (Organization)
 */
const getApplicants = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const internships = await Internship_js_1.Internship.find({ organization: org._id });
        const internshipIds = internships.map((i) => i._id);
        const applications = await Application_js_1.Application.find({
            internship: { $in: internshipIds },
            status: 'shortlisted', // approved by coordinator, visible to org
        })
            .populate({
            path: 'student',
            populate: { path: 'user', select: 'email' },
        })
            .populate('internship')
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
exports.getApplicants = getApplicants;
/**
 * @desc    Select / Reject Candidate
 * @route   PUT /api/org/applications/:id/select
 * @access  Private (Organization)
 */
const selectCandidate = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const { id } = req.params;
        const { status } = req.body; // 'accepted' or 'rejected'
        const application = await Application_js_1.Application.findById(id).populate('internship');
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        const internship = await Internship_js_1.Internship.findById(application.internship);
        if (!internship || internship.organization.toString() !== org._id.toString()) {
            res.status(403).json({ success: false, message: 'Unauthorized action on this application' });
            return;
        }
        if (status === 'accepted') {
            application.status = 'accepted';
            await application.save();
            // Place student
            const student = await Student_js_1.Student.findById(application.student);
            if (student) {
                student.currentInternship = internship._id;
                student.placementStatus = 'placed';
                await student.save();
                // Notify student
                await (0, notificationController_js_1.createNotification)(student.user, 'success', 'Application Selected', `Congratulations! You have been accepted by ${org.name} for the ${internship.title} role.`);
                // Notify coordinator if assigned
                if (student.assignedCoordinator) {
                    // Find the coordinator user ID
                    const coord = await Student_js_1.Student.findById(student._id).populate({
                        path: 'assignedCoordinator',
                        select: 'user',
                    });
                    const coordUser = coord?.assignedCoordinator?.user;
                    if (coordUser) {
                        await (0, notificationController_js_1.createNotification)(coordUser, 'info', 'Student Placed', `${student.name} was selected by ${org.name} for the ${internship.title} role.`);
                    }
                }
            }
            // Auto reject other applications of this student
            await Application_js_1.Application.updateMany({
                student: application.student,
                _id: { $ne: application._id },
                status: { $in: ['pending', 'shortlisted'] },
            }, {
                status: 'rejected',
                feedback: 'Automatically rejected as student was placed with another organization.',
            });
        }
        else {
            application.status = 'rejected';
            await application.save();
            const student = await Student_js_1.Student.findById(application.student);
            if (student) {
                // Notify student
                await (0, notificationController_js_1.createNotification)(student.user, 'error', 'Application Update', `Your application for the ${internship.title} role at ${org.name} was not selected.`);
            }
        }
        res.status(200).json({
            success: true,
            message: `Applicant status updated to '${status}'`,
            data: application,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.selectCandidate = selectCandidate;
/**
 * @desc    Submit Feedback and mark completion
 * @route   POST /api/org/feedback
 * @access  Private (Organization)
 */
const submitFeedback = async (req, res, next) => {
    try {
        const org = await Organization_js_1.Organization.findOne({ user: req.user?.id });
        if (!org) {
            res.status(404).json({ success: false, message: 'Organization profile not found' });
            return;
        }
        const { studentId, internshipId, rating, comments, markCompleted } = req.body;
        const feedback = await Feedback_js_1.Feedback.create({
            internship: internshipId,
            student: studentId,
            submittedBy: req.user?.id,
            targetRole: 'student',
            rating,
            comments,
        });
        const student = await Student_js_1.Student.findById(studentId);
        if (student) {
            if (markCompleted) {
                student.placementStatus = 'completed';
                await student.save();
                await (0, notificationController_js_1.createNotification)(student.user, 'success', 'Internship Completed', `Your internship at ${org.name} has been marked as completed. Please request your coordinator's final evaluation.`);
            }
            else {
                await (0, notificationController_js_1.createNotification)(student.user, 'info', 'Feedback Received', `${org.name} submitted performance feedback on your internship.`);
            }
        }
        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully',
            data: feedback,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.submitFeedback = submitFeedback;
