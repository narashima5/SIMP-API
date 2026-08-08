import { Router } from 'express';
import {
  getUsers,
  deleteUser,
  getInternships,
  moderateInternship,
  getApplications,
  generateReports,
} from '../controllers/adminController';
import { protect } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/internships', getInternships);
router.put('/internships/:id/status', moderateInternship);
router.get('/applications', getApplications);
router.get('/reports', generateReports);

export default router;
