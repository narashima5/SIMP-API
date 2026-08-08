import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { User } from '../models/User';
import { Student } from '../models/Student';
import { FacultyCoordinator } from '../models/FacultyCoordinator';
import { Organization } from '../models/Organization';
import { Internship } from '../models/Internship';
import { Application } from '../models/Application';

/**
 * @desc    Get all users list with profile details
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { role, search } = req.query;

    const query: any = {};
    if (role) query.role = role;
    if (search) query.email = { $regex: search as string, $options: 'i' };

    const users = await User.find(query).sort({ createdAt: -1 });

    const data = [];
    for (const u of users) {
      let details: any = null;
      if (u.role === 'student') {
        details = await Student.findOne({ user: u._id });
      } else if (u.role === 'coordinator') {
        details = await FacultyCoordinator.findOne({ user: u._id });
      } else if (u.role === 'organization') {
        details = await Organization.findOne({ user: u._id });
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Deactivate / Toggle user activation status
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin)
 */
export const deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const userToToggle = await User.findById(id);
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Manage/View all internships
 * @route   GET /api/admin/internships
 * @access  Private (Admin)
 */
export const getInternships = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const internships = await Internship.find()
      .populate('organization', 'name industry website')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: internships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve / Moderate Internship status
 * @route   PUT /api/admin/internships/:id/status
 * @access  Private (Admin)
 */
export const moderateInternship = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'open', 'closed', etc.

    const internship = await Internship.findById(id);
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications (Application Monitoring)
 * @route   GET /api/admin/applications
 * @access  Private (Admin)
 */
export const getApplications = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query;
    const query: any = {};
    if (status) query.status = status;

    const applications = await Application.find(query)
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
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate system placement and audit reports
 * @route   GET /api/admin/reports
 * @access  Private (Admin)
 */
export const generateReports = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const totalStudents = await Student.countDocuments();
    const placedStudents = await Student.countDocuments({ placementStatus: 'placed' });
    const completedStudents = await Student.countDocuments({ placementStatus: 'completed' });
    const totalCoordinators = await FacultyCoordinator.countDocuments();
    const totalOrgs = await Organization.countDocuments();
    const totalInternships = await Internship.countDocuments();
    const totalApplications = await Application.countDocuments();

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
  } catch (error) {
    next(error);
  }
};
