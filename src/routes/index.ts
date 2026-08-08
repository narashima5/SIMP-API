import { Router } from 'express';
import authRoutes from './authRoutes';
import studentRoutes from './studentRoutes';
import coordinatorRoutes from './coordinatorRoutes';
import organizationRoutes from './organizationRoutes';
import adminRoutes from './adminRoutes';
import internshipRoutes from './internshipRoutes';
import uploadRoutes from './uploadRoutes';
import notificationRoutes from './notificationRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/coordinator', coordinatorRoutes);
router.use('/faculty', coordinatorRoutes);
router.use('/org', organizationRoutes);
router.use('/admin', adminRoutes);
router.use('/internships', internshipRoutes);
router.use('/upload', uploadRoutes);
router.use('/notifications', notificationRoutes);

export default router;
