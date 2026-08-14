import { Router } from 'express';
import { createBooking, getUserBookings, cancelBooking } from '../controllers/bookingController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// Protected routes
router.use(verifyToken);

router.post('/', createBooking);
router.get('/', getUserBookings);
router.patch('/:id/cancel', cancelBooking);

export default router;
