import { Router } from 'express';
import { getVenues, getVenueById, getVenueSlots } from '../controllers/venueController.js';

const router = Router();

// Public routes for venues
router.get('/', getVenues);
router.get('/:id', getVenueById);
router.get('/:id/slots', getVenueSlots);

export default router;
