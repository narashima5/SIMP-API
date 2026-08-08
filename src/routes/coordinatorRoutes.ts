import { Router } from 'express';
import {
  getDashboard,
  getApplications,
  approveApplication,
  rejectApplication,
  getReports,
  submitEvaluation
} from '../controllers/coordinatorController';
import { protect } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);
router.use(authorize('coordinator'));

router.get('/dashboard', getDashboard);
router.get('/applications', getApplications);
router.put('/application/:id/approve', approveApplication);
router.put('/application/:id/reject', rejectApplication);
router.get('/reports', getReports);
router.post('/evaluation', submitEvaluation);

export default router;
