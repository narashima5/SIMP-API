import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getStudentInternships,
  applyInternship,
  getApplicationsStatus,
  withdrawApplication,
  submitProgressReport,
  updateProgressReport,
  getStudentReports,
  getStudentDocuments
} from '../controllers/studentController';
import { protect } from '../middleware/authMiddleware';
import { authorize } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);
router.use(authorize('student'));

router.route('/profile')
  .get(getProfile)
  .put(updateProfile);

router.get('/internships', getStudentInternships);
router.post('/apply', applyInternship);
router.get('/applications', getApplicationsStatus);
router.delete('/application/:id', withdrawApplication);
router.post('/report', submitProgressReport);
router.put('/report/:id', updateProgressReport);
router.get('/reports', getStudentReports);
router.get('/documents', getStudentDocuments);

export default router;
