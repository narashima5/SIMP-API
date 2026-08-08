import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { FacultyCoordinator } from '../models/FacultyCoordinator';
import { Student } from '../models/Student';
import { Application } from '../models/Application';
import { ProgressReport } from '../models/ProgressReport';
import { FileMetadata } from '../models/FileMetadata';
import { createNotification } from './notificationController';

/**
 * @desc    View Coordinator Dashboard
 * @route   GET /api/faculty/dashboard
 * @access  Private (Coordinator)
 */
export const getDashboard = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const coordinator = await FacultyCoordinator.findOne({ user: req.user!.id });
    if (!coordinator) {
      res.status(404).json({ success: false, message: 'Faculty profile not found' });
      return;
    }

    // Find assigned students
    const students = await Student.find({ assignedCoordinator: coordinator._id })
      .populate('user', '-password')
      .populate('currentInternship');

    const studentIds = students.map((s) => s._id);

    // Find pending applications for assigned students
    const pendingApplications = await Application.find({
      student: { $in: studentIds },
      status: 'pending',
    }).populate('student').populate('internship');

    // Find pending log sheets for assigned students
    const pendingReports = await ProgressReport.find({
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View Internship Applications
 * @route   GET /api/faculty/applications
 * @access  Private (Coordinator)
 */
export const getApplications = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const coordinator = await FacultyCoordinator.findOne({ user: req.user!.id });
    if (!coordinator) {
      res.status(404).json({ success: false, message: 'Faculty profile not found' });
      return;
    }

    const students = await Student.find({ assignedCoordinator: coordinator._id });
    const studentIds = students.map((s) => s._id);

    const applications = await Application.find({ student: { $in: studentIds } })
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve Application
 * @route   PUT /api/faculty/application/:id/approve
 * @access  Private (Coordinator)
 */
export const approveApplication = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id).populate('internship');
    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }

    application.status = 'shortlisted';
    application.reviewedDate = new Date();
    await application.save();

    // Notify student
    const student = await Student.findById(application.student);
    const internshipTitle = (application.internship as any)?.title || 'Internship';
    if (student) {
      await createNotification(
        student.user,
        'success',
        'Application Shortlisted',
        `Your application for the ${internshipTitle} role has been approved by your coordinator and forwarded to the organization.`
      );
    }

    res.status(200).json({
      success: true,
      message: 'Application approved and forwarded to organization successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject Application
 * @route   PUT /api/faculty/application/:id/reject
 * @access  Private (Coordinator)
 */
export const rejectApplication = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { feedback } = req.body;

    const application = await Application.findById(id).populate('internship');
    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }

    application.status = 'rejected';
    application.feedback = feedback || 'Does not meet prerequisites.';
    application.reviewedDate = new Date();
    await application.save();

    // Check if student has other applications, if not reset status
    const student = await Student.findById(application.student);
    if (student && student.placementStatus === 'applied') {
      const activeAppsCount = await Application.countDocuments({
        student: student._id,
        status: { $in: ['pending', 'shortlisted'] },
      });
      if (activeAppsCount === 0) {
        student.placementStatus = 'unplaced';
        await student.save();
      }
    }

    // Notify student
    const internshipTitle = (application.internship as any)?.title || 'Internship';
    if (student) {
      await createNotification(
        student.user,
        'error',
        'Application Rejected',
        `Your application for the ${internshipTitle} role was rejected by your coordinator. Feedback: ${application.feedback}`
      );
    }

    res.status(200).json({
      success: true,
      message: 'Application rejected successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Monitor Student progress reports
 * @route   GET /api/faculty/reports
 * @access  Private (Coordinator)
 */
export const getReports = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const coordinator = await FacultyCoordinator.findOne({ user: req.user!.id });
    if (!coordinator) {
      res.status(404).json({ success: false, message: 'Faculty profile not found' });
      return;
    }

    const students = await Student.find({ assignedCoordinator: coordinator._id });
    const studentIds = students.map((s) => s._id);

    // Get weekly reports with populated student & internship data
    const reports = await ProgressReport.find({ student: { $in: studentIds } })
      .populate('student')
      .populate('internship')
      .sort({ weekNumber: -1 });

    // Fetch upload documents metadata for these students
    const documents = await FileMetadata.find({ user: { $in: students.map((s) => s.user) } })
      .populate('user', 'name email');

    res.status(200).json({
      success: true,
      data: {
        reports,
        documents,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit report evaluation / comment
 * @route   POST /api/faculty/evaluation
 * @access  Private (Coordinator)
 */
export const submitEvaluation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { reportId, status, comments, isFinal, studentId } = req.body;

    if (isFinal && studentId) {
      // Mark entire internship as completed
      const student = await Student.findById(studentId);
      if (!student) {
        res.status(404).json({ success: false, message: 'Student profile not found' });
        return;
      }
      student.placementStatus = 'completed';
      await student.save();

      // Trigger notification
      await createNotification(
        student.user,
        'success',
        'Final Evaluation Completed',
        'Your coordinator has completed your final evaluation. The internship is officially marked as completed!'
      );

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

    const report = await ProgressReport.findById(reportId);
    if (!report) {
      res.status(404).json({ success: false, message: 'Progress report not found' });
      return;
    }

    report.status = status || 'approved';
    report.comments = comments || 'Approved.';
    await report.save();

    // Trigger notification
    const student = await Student.findById(report.student);
    if (student) {
      await createNotification(
        student.user,
        report.status === 'approved' ? 'success' : 'warning',
        'Weekly Report Evaluated',
        `Your progress report for Week ${report.weekNumber} has been ${report.status} by the coordinator.`
      );
    }

    res.status(200).json({
      success: true,
      message: `Weekly report evaluated successfully. Status: ${report.status}`,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};
