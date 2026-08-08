import { Router } from 'express';
import { register, login, logout, refresh } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';
import { registerValidator, loginValidator } from '../validators/authValidator';

const router = Router();

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.post('/logout', protect, logout);
router.post('/refresh', refresh);

export default router;
