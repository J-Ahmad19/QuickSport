import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { 
  createVenue, 
  getMyVenues, 
  updateVenue, 
  deleteVenue, 
  createCourt, 
  updateCourt, 
  deleteCourt,
  addMaintenanceSlot,
  removeMaintenanceSlot,
  getOwnerBookings,
  getOwnerDashboard
} from '../controllers/ownerController.js';

const router = Router();

// Protect all routes with auth and FACILITY_OWNER role
router.use(verifyToken);
router.use(requireRole(['FACILITY_OWNER']));

// Venues
router.post('/venues', createVenue);
router.get('/venues', getMyVenues);
router.put('/venues/:id', updateVenue);
router.delete('/venues/:id', deleteVenue);

// Courts
router.post('/courts', createCourt);
router.put('/courts/:id', updateCourt);
router.delete('/courts/:id', deleteCourt);
router.post('/courts/:id/maintenance', addMaintenanceSlot);
router.delete('/courts/:id/maintenance/:slotId', removeMaintenanceSlot);

// Bookings & Dashboard
router.get('/bookings', getOwnerBookings);
router.get('/dashboard', getOwnerDashboard);

export default router;
