import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { Organization } from '../models/Organization';
import { Internship } from '../models/Internship';
import { Application } from '../models/Application';
import { Student } from '../models/Student';
import { Feedback } from '../models/Feedback';
import { createNotification } from './notificationController';

/**
 * @desc    Get Organization Dashboard stats
 * @route   GET /api/org/dashboard
 * @access  Private (Organization)
 */
export const getDashboardStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const internships = await Internship.find({ organization: org._id });
    const internshipIds = internships.map((i) => i._id);

    const totalPostings = internships.length;
    const totalApplicants = await Application.countDocuments({ internship: { $in: internshipIds } });
    const selectedStudents = await Application.countDocuments({ internship: { $in: internshipIds }, status: 'accepted' });
    const pendingApplications = await Application.countDocuments({ internship: { $in: internshipIds }, status: 'shortlisted' });
    
    // An active intern is a student placed at one of our internships whose status is 'placed'
    const activeInterns = await Student.find({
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create Internship
 * @route   POST /api/org/internships
 * @access  Private (Organization)
 */
export const createInternship = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const {
      title,
      description,
      skillsRequired,
      durationWeeks,
      location,
      stipend,
      internshipType,
      startDate,
      endDate,
      openingsCount,
      applicationDeadline,
    } = req.body;

    const internship = await Internship.create({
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Edit Internship
 * @route   PUT /api/org/internships/:id
 * @access  Private (Organization)
 */
export const editInternship = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const internship = await Internship.findOne({ _id: req.params.id, organization: org._id });
    if (!internship) {
      res.status(404).json({ success: false, message: 'Internship not found or unauthorized' });
      return;
    }

    const {
      title,
      description,
      skillsRequired,
      durationWeeks,
      location,
      stipend,
      internshipType,
      startDate,
      endDate,
      openingsCount,
      applicationDeadline,
      status,
    } = req.body;

    if (title !== undefined) internship.title = title;
    if (description !== undefined) internship.description = description;
    if (skillsRequired !== undefined) internship.skillsRequired = skillsRequired;
    if (durationWeeks !== undefined) internship.durationWeeks = durationWeeks;
    if (location !== undefined) internship.location = location;
    if (stipend !== undefined) internship.stipend = stipend;
    if (internshipType !== undefined) internship.internshipType = internshipType;
    if (startDate !== undefined) internship.startDate = startDate;
    if (endDate !== undefined) internship.endDate = endDate;
    if (openingsCount !== undefined) internship.openingsCount = openingsCount;
    if (applicationDeadline !== undefined) internship.applicationDeadline = applicationDeadline;
    if (status !== undefined) internship.status = status;

    await internship.save();

    res.status(200).json({
      success: true,
      message: 'Internship updated successfully',
      data: internship,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete/Close Internship
 * @route   DELETE /api/org/internships/:id
 * @access  Private (Organization)
 */
export const deleteInternship = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const internship = await Internship.findOne({ _id: req.params.id, organization: org._id });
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View Organization's own Internship listings
 * @route   GET /api/org/internships
 * @access  Private (Organization)
 */
export const getMyInternships = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const internships = await Internship.find({ organization: org._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: internships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View Applicants (only coordinator-approved/shortlisted)
 * @route   GET /api/org/applicants
 * @access  Private (Organization)
 */
export const getApplicants = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const internships = await Internship.find({ organization: org._id });
    const internshipIds = internships.map((i) => i._id);

    const applications = await Application.find({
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Select / Reject Candidate
 * @route   PUT /api/org/applications/:id/select
 * @access  Private (Organization)
 */
export const selectCandidate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const { id } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'

    const application = await Application.findById(id).populate('internship');
    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }

    const internship = await Internship.findById(application.internship);
    if (!internship || internship.organization.toString() !== org._id.toString()) {
      res.status(403).json({ success: false, message: 'Unauthorized action on this application' });
      return;
    }

    if (status === 'accepted') {
      application.status = 'accepted';
      await application.save();

      // Place student
      const student = await Student.findById(application.student);
      if (student) {
        student.currentInternship = internship._id;
        student.placementStatus = 'placed';
        await student.save();

        // Notify student
        await createNotification(
          student.user,
          'success',
          'Application Selected',
          `Congratulations! You have been accepted by ${org.name} for the ${internship.title} role.`
        );

        // Notify coordinator if assigned
        if (student.assignedCoordinator) {
          // Find the coordinator user ID
          const coord = await Student.findById(student._id).populate({
            path: 'assignedCoordinator',
            select: 'user',
          });
          const coordUser = (coord?.assignedCoordinator as any)?.user;
          if (coordUser) {
            await createNotification(
              coordUser,
              'info',
              'Student Placed',
              `${student.name} was selected by ${org.name} for the ${internship.title} role.`
            );
          }
        }
      }

      // Auto reject other applications of this student
      await Application.updateMany(
        {
          student: application.student,
          _id: { $ne: application._id },
          status: { $in: ['pending', 'shortlisted'] },
        },
        {
          status: 'rejected',
          feedback: 'Automatically rejected as student was placed with another organization.',
        }
      );
    } else {
      application.status = 'rejected';
      await application.save();

      const student = await Student.findById(application.student);
      if (student) {
        // Notify student
        await createNotification(
          student.user,
          'error',
          'Application Update',
          `Your application for the ${internship.title} role at ${org.name} was not selected.`
        );
      }
    }

    res.status(200).json({
      success: true,
      message: `Applicant status updated to '${status}'`,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit Feedback and mark completion
 * @route   POST /api/org/feedback
 * @access  Private (Organization)
 */
export const submitFeedback = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const org = await Organization.findOne({ user: req.user?.id });
    if (!org) {
      res.status(404).json({ success: false, message: 'Organization profile not found' });
      return;
    }

    const { studentId, internshipId, rating, comments, markCompleted } = req.body;

    const feedback = await Feedback.create({
      internship: internshipId,
      student: studentId,
      submittedBy: req.user?.id,
      targetRole: 'student',
      rating,
      comments,
    });

    const student = await Student.findById(studentId);
    if (student) {
      if (markCompleted) {
        student.placementStatus = 'completed';
        await student.save();

        await createNotification(
          student.user,
          'success',
          'Internship Completed',
          `Your internship at ${org.name} has been marked as completed. Please request your coordinator's final evaluation.`
        );
      } else {
        await createNotification(
          student.user,
          'info',
          'Feedback Received',
          `${org.name} submitted performance feedback on your internship.`
        );
      }
    }

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};
