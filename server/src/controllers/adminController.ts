import { Response } from 'express';
import pool from '../config/db.js';
import { AuthRequest } from '../middlewares/authMiddleware.js';

export const getPendingVenues = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT v.*, u.full_name as owner_name, u.email as owner_email 
      FROM venues v
      JOIN users u ON v.owner_id = u.id
      WHERE v.approval_status = 'PENDING'
      ORDER BY v.created_at ASC
    `);

    // Attach courts and photos
    const venues = await Promise.all(result.rows.map(async (venue) => {
      const courtsResult = await pool.query('SELECT * FROM courts WHERE venue_id = $1', [venue.id]);
      const photosResult = await pool.query('SELECT * FROM venue_photos WHERE venue_id = $1', [venue.id]);
      return {
        ...venue,
        courts: courtsResult.rows,
        photos: photosResult.rows
      };
    }));

    res.json(venues);
  } catch (error) {
    console.error('Error fetching pending venues:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const approveVenue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE venues SET approval_status = 'APPROVED', admin_comments = NULL
       WHERE id = $1 AND approval_status = 'PENDING' RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Venue not found or not in pending state' });
      return;
    }

    res.json({ message: 'Venue approved successfully', venue: result.rows[0] });
  } catch (error) {
    console.error('Error approving venue:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const rejectVenue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { comments } = req.body;

    const result = await pool.query(
      `UPDATE venues SET approval_status = 'REJECTED', admin_comments = $1
       WHERE id = $2 AND approval_status = 'PENDING' RETURNING *`,
      [comments, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Venue not found or not in pending state' });
      return;
    }

    res.json({ message: 'Venue rejected successfully', venue: result.rows[0] });
  } catch (error) {
    console.error('Error rejecting venue:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { search, role, status } = req.query;

    let query = `
      SELECT id, email, full_name, role, is_verified, is_banned, created_at
      FROM users
      WHERE 1=1
    `;
    const values: any[] = [];
    let valueIndex = 1;

    if (search) {
      query += ` AND (email ILIKE $${valueIndex} OR full_name ILIKE $${valueIndex})`;
      values.push(`%${search}%`);
      valueIndex++;
    }

    if (role) {
      query += ` AND role = $${valueIndex}`;
      values.push(role);
      valueIndex++;
    }

    if (status === 'banned') {
      query += ` AND is_banned = TRUE`;
    } else if (status === 'active') {
      query += ` AND is_banned = FALSE`;
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const toggleUserBan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const userCheck = await pool.query('SELECT is_banned FROM users WHERE id = $1', [id]);
    
    if (userCheck.rows.length === 0) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const currentBanStatus = userCheck.rows[0].is_banned;
    const result = await pool.query(
      'UPDATE users SET is_banned = $1 WHERE id = $2 RETURNING id, email, is_banned',
      [!currentBanStatus, id]
    );

    res.json({
      message: `User ${!currentBanStatus ? 'banned' : 'unbanned'} successfully`,
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error toggling user ban:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserBookingHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT b.*, c.name as court_name, c.sport_type, v.name as venue_name, v.short_location
      FROM bookings b
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE b.user_id = $1
      ORDER BY b.booking_date DESC, b.start_time DESC
    `, [id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user booking history:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAdminDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const statsResult = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'USER') as total_users,
        (SELECT COUNT(*) FROM users WHERE role = 'FACILITY_OWNER') as total_owners,
        (SELECT COUNT(*) FROM bookings) as total_bookings,
        (SELECT COUNT(*) FROM courts) as total_active_courts
    `);

    res.json({
      totalUsers: parseInt(statsResult.rows[0].total_users, 10),
      totalOwners: parseInt(statsResult.rows[0].total_owners, 10),
      totalBookings: parseInt(statsResult.rows[0].total_bookings, 10),
      totalActiveCourts: parseInt(statsResult.rows[0].total_active_courts, 10)
    });
  } catch (error) {
    console.error('Error fetching admin dashboard:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
