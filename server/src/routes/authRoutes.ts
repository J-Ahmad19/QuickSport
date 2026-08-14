import { Router } from 'express';
import { registerUser, loginUser, verifyOTP, forgotPassword, resetPassword } from '../controllers/authController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/verify-otp', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Example protected route for testing
router.get('/me', verifyToken, (req, res) => {
  res.json({ message: 'Protected data', user: (req as any).user });
});

export default router;
