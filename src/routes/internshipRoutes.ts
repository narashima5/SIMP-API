import { Router } from 'express';
import { getInternships, getInternshipById } from '../controllers/internshipController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// Retrieve all internships (open to authenticated users)
router.get('/', protect, getInternships);

// Retrieve details for a specific internship
router.get('/:id', protect, getInternshipById);

export default router;
