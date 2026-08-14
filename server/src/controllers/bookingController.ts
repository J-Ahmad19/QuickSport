import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import pool from '../config/db.js';

export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { court_id, booking_date, start_time, end_time, total_price } = req.body;

    if (!court_id || !booking_date || !start_time || !end_time || !total_price) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    // Check for overlapping bookings
    const overlapCheck = await pool.query(`
      SELECT id FROM bookings 
      WHERE court_id = $1 
      AND booking_date = $2 
      AND status != 'CANCELLED'
      AND (
        (start_time < $4 AND end_time > $3)
      )
    `, [court_id, booking_date, start_time, end_time]);

    if (overlapCheck.rows.length > 0) {
      res.status(409).json({ message: 'Time slot is already booked' });
      return;
    }

    const newBooking = await pool.query(`
      INSERT INTO bookings (user_id, court_id, booking_date, start_time, end_time, total_price)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [userId, court_id, booking_date, start_time, end_time, total_price]);

    res.status(201).json({
      message: 'Booking successful',
      booking: newBooking.rows[0]
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Server error during booking' });
  }
};

export const getUserBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    
    const result = await pool.query(`
      SELECT b.*, c.name as court_name, c.sport_type, v.name as venue_name, v.short_location
      FROM bookings b
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE b.user_id = $1
      ORDER BY b.booking_date DESC, b.start_time DESC
    `, [userId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Ensure the booking belongs to the user
    const checkResult = await pool.query('SELECT user_id, status FROM bookings WHERE id = $1', [id]);
    
    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    if (checkResult.rows[0].user_id !== userId) {
      res.status(403).json({ message: 'Unauthorized' });
      return;
    }

    if (checkResult.rows[0].status !== 'CONFIRMED') {
      res.status(400).json({ message: 'Booking cannot be cancelled' });
      return;
    }

    const updated = await pool.query(`
      UPDATE bookings SET status = 'CANCELLED' WHERE id = $1 RETURNING *
    `, [id]);

    res.json({
      message: 'Booking cancelled successfully',
      booking: updated.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
