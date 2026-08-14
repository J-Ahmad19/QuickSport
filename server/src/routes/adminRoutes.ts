import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { 
  getPendingVenues, 
  approveVenue, 
  rejectVenue,
  getAllUsers,
  toggleUserBan,
  getUserBookingHistory,
  getAdminDashboard
} from '../controllers/adminController.js';

const router = Router();

// Protect all routes with auth and ADMIN role
router.use(verifyToken);
router.use(requireRole(['ADMIN']));

// Facility Approvals
router.get('/venues/pending', getPendingVenues);
router.put('/venues/:id/approve', approveVenue);
router.put('/venues/:id/reject', rejectVenue);

// User Management & Moderation
router.get('/users', getAllUsers);
router.put('/users/:id/ban', toggleUserBan);
router.get('/users/:id/bookings', getUserBookingHistory);

// Dashboard
router.get('/dashboard', getAdminDashboard);

export default router;
