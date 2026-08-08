import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Student } from '../models/Student';
import { Internship } from '../models/Internship';
import { Application } from '../models/Application';
import { ProgressReport } from '../models/ProgressReport';
import { User } from '../models/User';
import { FileMetadata } from '../models/FileMetadata';
import { FacultyCoordinator } from '../models/FacultyCoordinator';
import { createNotification } from './notificationController';

/**
 * @desc    View Student Profile
 * @route   GET /api/students/profile
 * @access  Private (Student)
 */
export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const student = await Student.findOne({ user: req.user!.id })
      .populate('user', '-password')
      .populate('assignedCoordinator')
      .populate('currentInternship');

    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update Student Profile
 * @route   PUT /api/students/profile
 * @access  Private (Student)
 */
export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, phone, cgpa, skills, bio } = req.body;

    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    // Update User model fields if name is changed
    if (name) {
      await User.findByIdAndUpdate(req.user!.id, { name });
      student.name = name;
    }

    if (phone !== undefined) student.phone = phone;
    if (cgpa !== undefined) student.cgpa = cgpa;
    if (skills !== undefined) student.skills = skills;
    if (bio !== undefined) student.bio = bio;

    await student.save();

    const updatedProfile = await Student.findOne({ user: req.user!.id })
      .populate('user', '-password')
      .populate('assignedCoordinator')
      .populate('currentInternship');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Available Internships (listings matching student criteria)
 * @route   GET /api/students/internships
 * @access  Private (Student)
 */
export const getStudentInternships = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search } = req.query;

    const query: any = { status: 'open' };

    if (search) {
      query.$or = [
        { title: { $regex: search as string, $options: 'i' } },
        { description: { $regex: search as string, $options: 'i' } },
      ];
    }

    const internships = await Internship.find(query)
      .populate('organization', 'name industry website contactEmail')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: internships.length,
      data: internships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Apply for an internship
 * @route   POST /api/students/apply
 * @access  Private (Student)
 */
export const applyInternship = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { internshipId, coverLetter, resumeUrlOverride } = req.body;

    if (!internshipId) {
      res.status(400).json({ success: false, message: 'Internship ID is required' });
      return;
    }

    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    if (student.placementStatus === 'placed' || student.placementStatus === 'completed') {
      res.status(400).json({
        success: false,
        message: 'You are already placed or have completed an internship, cannot apply to new listings.',
      });
      return;
    }

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      res.status(404).json({ success: false, message: 'Internship listing not found' });
      return;
    }

    if (internship.status !== 'open') {
      res.status(400).json({ success: false, message: 'This internship is no longer accepting applications' });
      return;
    }

    // Check if duplicate application
    const existingApp = await Application.findOne({ student: student._id, internship: internshipId });
    if (existingApp) {
      res.status(400).json({ success: false, message: 'You have already applied for this internship' });
      return;
    }

    // Create Application
    const application = await Application.create({
      student: student._id,
      internship: internshipId,
      coverLetter,
      resumeUrlOverride: resumeUrlOverride || student.resumeUrl,
      appliedDate: new Date(),
    });

    // Update student placement status to applied
    if (student.placementStatus === 'unplaced') {
      student.placementStatus = 'applied';
      await student.save();
    }

    // Increment applicantsCount on internship
    internship.applicantsCount += 1;
    await internship.save();

    // Trigger Notification to Coordinator
    if (student.assignedCoordinator) {
      const coordinator = await FacultyCoordinator.findById(student.assignedCoordinator);
      if (coordinator) {
        await createNotification(
          coordinator.user,
          'info',
          'New Internship Application',
          `${student.name} has submitted an application for the ${internship.title} role.`
        );
      }
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View Applications Status
 * @route   GET /api/students/applications
 * @access  Private (Student)
 */
export const getApplicationsStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const applications = await Application.find({ student: student._id })
      .populate({
        path: 'internship',
        populate: {
          path: 'organization',
          select: 'name industry website contactEmail',
        },
      })
      .sort({ appliedDate: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Withdraw Application
 * @route   DELETE /api/students/application/:id
 * @access  Private (Student)
 */
export const withdrawApplication = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const application = await Application.findOne({ _id: id, student: student._id });
    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found or you are not authorized' });
      return;
    }

    if (application.status === 'accepted') {
      res.status(400).json({ success: false, message: 'Cannot withdraw an already accepted application' });
      return;
    }

    // Decrement applicants count
    await Internship.findByIdAndUpdate(application.internship, { $inc: { applicantsCount: -1 } });

    // Remove application
    await Application.findByIdAndDelete(id);

    // Reset student status if no other active applications
    const activeAppsCount = await Application.countDocuments({ student: student._id });
    if (activeAppsCount === 0 && student.placementStatus === 'applied') {
      student.placementStatus = 'unplaced';
      await student.save();
    }

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit progress report
 * @route   POST /api/students/report
 * @access  Private (Student)
 */
export const submitProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { weekNumber, startDate, endDate, tasksCompleted, challengesFaced, hoursLogged } = req.body;

    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    if (!student.currentInternship) {
      res.status(400).json({ success: false, message: 'You are not assigned to any active internship' });
      return;
    }

    if (!student.assignedCoordinator) {
      res.status(400).json({ success: false, message: 'You do not have an assigned faculty coordinator' });
      return;
    }

    // Validate week number unique constraints
    const existingReport = await ProgressReport.findOne({ student: student._id, weekNumber });
    if (existingReport) {
      res.status(400).json({ success: false, message: `Report for Week ${weekNumber} has already been submitted` });
      return;
    }

    const report = await ProgressReport.create({
      student: student._id,
      coordinator: student.assignedCoordinator,
      internship: student.currentInternship,
      weekNumber,
      startDate,
      endDate,
      tasksCompleted,
      challengesFaced,
      hoursLogged,
      status: 'pending',
    });

    // Trigger Notification to Coordinator
    if (student.assignedCoordinator) {
      const coordinator = await FacultyCoordinator.findById(student.assignedCoordinator);
      if (coordinator) {
        await createNotification(
          coordinator.user,
          'info',
          'New Weekly Report Logged',
          `${student.name} has submitted their progress report for Week ${weekNumber}.`
        );
      }
    }

    res.status(201).json({
      success: true,
      message: `Weekly report for Week ${weekNumber} submitted successfully`,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update progress report (Edit)
 * @route   PUT /api/students/report/:id
 * @access  Private (Student)
 */
export const updateProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { tasksCompleted, challengesFaced, hoursLogged, startDate, endDate } = req.body;

    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const report = await ProgressReport.findOne({ _id: id, student: student._id });
    if (!report) {
      res.status(404).json({ success: false, message: 'Progress report not found or you are not authorized' });
      return;
    }

    if (report.status === 'approved') {
      res.status(400).json({ success: false, message: 'Cannot edit an already approved progress report' });
      return;
    }

    // Update and reset to pending if it was rejected previously
    if (tasksCompleted !== undefined) report.tasksCompleted = tasksCompleted;
    if (challengesFaced !== undefined) report.challengesFaced = challengesFaced;
    if (hoursLogged !== undefined) report.hoursLogged = hoursLogged;
    if (startDate !== undefined) report.startDate = startDate;
    if (endDate !== undefined) report.endDate = endDate;
    report.status = 'pending';

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Weekly report updated successfully',
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student progress reports
 * @route   GET /api/students/reports
 * @access  Private (Student)
 */
export const getStudentReports = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const student = await Student.findOne({ user: req.user!.id });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const reports = await ProgressReport.find({ student: student._id }).sort({ weekNumber: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student uploaded documents
 * @route   GET /api/students/documents
 * @access  Private (Student)
 */
export const getStudentDocuments = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const documents = await FileMetadata.find({ user: req.user!.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};
