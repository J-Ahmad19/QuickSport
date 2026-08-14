import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// Protected routes
router.use(verifyToken);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

export default router;
