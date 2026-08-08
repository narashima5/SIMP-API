import { Router } from 'express';
import {
  getDashboardStats,
  createInternship,
  editInternship,
  deleteInternship,
  getMyInternships,
  getApplicants,
  selectCandidate,
  submitFeedback,
} from '../controllers/organizationController';
import { protect } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);
router.use(authorize('organization'));

router.get('/dashboard', getDashboardStats);
router.get('/internships', getMyInternships);
router.post('/internships', createInternship);
router.put('/internships/:id', editInternship);
router.delete('/internships/:id', deleteInternship);
router.get('/applicants', getApplicants);
router.put('/applications/:id/select', selectCandidate);
router.post('/feedback', submitFeedback);

export default router;
