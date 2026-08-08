import { Request, Response, NextFunction } from 'express';
import { Internship } from '../models/Internship';

/**
 * @desc    Get all internships (with search & filters)
 * @route   GET /api/internships
 * @access  Public / Private
 */
export const getInternships = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, location, status } = req.query;

    const query: any = {};

    // Only show open internships by default for students
    if (status) {
      query.status = status;
    } else {
      query.status = 'open';
    }

    if (location) {
      query.location = location;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search as string, $options: 'i' } },
        { description: { $regex: search as string, $options: 'i' } },
      ];
    }

    const internships = await Internship.find(query)
      .populate('organization', 'name industry website contactEmail logo')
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
 * @desc    Get internship by ID
 * @route   GET /api/internships/:id
 * @access  Public / Private
 */
export const getInternshipById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const internship = await Internship.findById(id).populate(
      'organization',
      'name industry website contactEmail logo'
    );

    if (!internship) {
      res.status(404).json({ success: false, message: 'Internship listing not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: internship,
    });
  } catch (error) {
    next(error);
  }
};
