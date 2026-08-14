import { Response } from 'express';
import pool from '../config/db.js';
import { AuthRequest } from '../middlewares/authMiddleware.js';

export const createVenue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { name, description, address, short_location, sports_supported, amenities, photo_urls } = req.body;

    if (!name || !description || !address || !short_location) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    await pool.query('BEGIN'); // Start transaction

    const result = await pool.query(
      `INSERT INTO venues (owner_id, name, description, address, short_location, sports_supported, amenities, approval_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING')
       RETURNING *`,
      [ownerId, name, description, address, short_location, sports_supported || [], amenities || []]
    );
    const newVenue = result.rows[0];

    if (photo_urls && Array.isArray(photo_urls)) {
      for (let i = 0; i < photo_urls.length; i++) {
        await pool.query(
          `INSERT INTO venue_photos (venue_id, photo_url, is_primary) VALUES ($1, $2, $3)`,
          [newVenue.id, photo_urls[i], i === 0]
        );
      }
    }

    await pool.query('COMMIT');
    res.status(201).json({ message: 'Venue created successfully. Pending admin approval.', venue: newVenue });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Error creating venue:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMyVenues = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const result = await pool.query('SELECT * FROM venues WHERE owner_id = $1 ORDER BY created_at DESC', [ownerId]);
    
    // Attach courts and photos
    const venues = await Promise.all(result.rows.map(async (venue) => {
      const courtsResult = await pool.query('SELECT * FROM courts WHERE venue_id = $1', [venue.id]);
      
      const courtsWithSlots = await Promise.all(courtsResult.rows.map(async (court) => {
        const slotsResult = await pool.query('SELECT * FROM time_slots WHERE court_id = $1 AND is_maintenance = TRUE ORDER BY start_datetime ASC', [court.id]);
        return {
          ...court,
          maintenance_slots: slotsResult.rows
        };
      }));

      const photosResult = await pool.query('SELECT * FROM venue_photos WHERE venue_id = $1', [venue.id]);
      return {
        ...venue,
        courts: courtsWithSlots,
        photos: photosResult.rows
      };
    }));

    res.json(venues);
  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateVenue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { id } = req.params;
    const { name, description, address, short_location, sports_supported, amenities, photo_urls } = req.body;

    const checkResult = await pool.query('SELECT * FROM venues WHERE id = $1 AND owner_id = $2', [id, ownerId]);
    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Venue not found or unauthorized' });
      return;
    }

    await pool.query('BEGIN');

    const result = await pool.query(
      `UPDATE venues SET name = $1, description = $2, address = $3, short_location = $4, sports_supported = $5, amenities = $6
       WHERE id = $7 AND owner_id = $8 RETURNING *`,
      [name, description, address, short_location, sports_supported, amenities, id, ownerId]
    );

    if (photo_urls && Array.isArray(photo_urls)) {
      await pool.query('DELETE FROM venue_photos WHERE venue_id = $1', [id]);
      for (let i = 0; i < photo_urls.length; i++) {
        await pool.query(
          `INSERT INTO venue_photos (venue_id, photo_url, is_primary) VALUES ($1, $2, $3)`,
          [id, photo_urls[i], i === 0]
        );
      }
    }

    await pool.query('COMMIT');
    res.json({ message: 'Venue updated successfully', venue: result.rows[0] });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Error updating venue:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteVenue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { id } = req.params;

    const checkResult = await pool.query('SELECT * FROM venues WHERE id = $1 AND owner_id = $2', [id, ownerId]);
    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Venue not found or unauthorized' });
      return;
    }

    await pool.query('DELETE FROM venues WHERE id = $1', [id]);
    res.json({ message: 'Venue deleted successfully' });
  } catch (error) {
    console.error('Error deleting venue:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createCourt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { venue_id, name, sport_type, price_per_hour, operating_start, operating_end } = req.body;

    const checkResult = await pool.query('SELECT * FROM venues WHERE id = $1 AND owner_id = $2', [venue_id, ownerId]);
    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Venue not found or unauthorized' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO courts (venue_id, name, sport_type, price_per_hour, operating_start, operating_end)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [venue_id, name, sport_type, price_per_hour, operating_start, operating_end]
    );

    res.status(201).json({ message: 'Court added successfully', court: result.rows[0] });
  } catch (error) {
    console.error('Error creating court:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCourt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { id } = req.params;
    const { name, sport_type, price_per_hour, operating_start, operating_end } = req.body;

    const checkResult = await pool.query(`
      SELECT c.id FROM courts c
      JOIN venues v ON c.venue_id = v.id
      WHERE c.id = $1 AND v.owner_id = $2
    `, [id, ownerId]);

    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Court not found or unauthorized' });
      return;
    }

    const result = await pool.query(
      `UPDATE courts SET name = $1, sport_type = $2, price_per_hour = $3, operating_start = $4, operating_end = $5
       WHERE id = $6 RETURNING *`,
      [name, sport_type, price_per_hour, operating_start, operating_end, id]
    );

    res.json({ message: 'Court updated successfully', court: result.rows[0] });
  } catch (error) {
    console.error('Error updating court:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteCourt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { id } = req.params;

    const checkResult = await pool.query(`
      SELECT c.id FROM courts c
      JOIN venues v ON c.venue_id = v.id
      WHERE c.id = $1 AND v.owner_id = $2
    `, [id, ownerId]);

    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Court not found or unauthorized' });
      return;
    }

    await pool.query('DELETE FROM courts WHERE id = $1', [id]);
    res.json({ message: 'Court deleted successfully' });
  } catch (error) {
    console.error('Error deleting court:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const addMaintenanceSlot = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { id: court_id } = req.params;
    const { start_datetime, end_datetime } = req.body;

    // Verify ownership
    const checkResult = await pool.query(`
      SELECT c.id FROM courts c
      JOIN venues v ON c.venue_id = v.id
      WHERE c.id = $1 AND v.owner_id = $2
    `, [court_id, ownerId]);

    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Court not found or unauthorized' });
      return;
    }

    const result = await pool.query(`
      INSERT INTO time_slots (court_id, start_datetime, end_datetime, is_maintenance)
      VALUES ($1, $2, $3, TRUE) RETURNING *
    `, [court_id, start_datetime, end_datetime]);

    res.status(201).json({ message: 'Maintenance slot added successfully', slot: result.rows[0] });
  } catch (error) {
    console.error('Error adding maintenance slot:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const removeMaintenanceSlot = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { id: court_id, slotId } = req.params;

    // Verify ownership
    const checkResult = await pool.query(`
      SELECT c.id FROM courts c
      JOIN venues v ON c.venue_id = v.id
      WHERE c.id = $1 AND v.owner_id = $2
    `, [court_id, ownerId]);

    if (checkResult.rows.length === 0) {
      res.status(404).json({ message: 'Court not found or unauthorized' });
      return;
    }

    await pool.query('DELETE FROM time_slots WHERE id = $1 AND court_id = $2 AND is_maintenance = TRUE', [slotId, court_id]);
    res.json({ message: 'Maintenance slot removed successfully' });
  } catch (error) {
    console.error('Error removing maintenance slot:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getOwnerBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;
    const { status } = req.query;

    let query = `
      SELECT b.*, u.full_name as user_name, u.email as user_email, 
             c.name as court_name, c.sport_type, v.name as venue_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE v.owner_id = $1
    `;
    const values: any[] = [ownerId];

    if (status) {
      query += ` AND b.status = $2`;
      values.push(status);
    }

    query += ` ORDER BY b.booking_date DESC, b.start_time DESC`;

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching owner bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getOwnerDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ownerId = req.user?.id;

    // Total Bookings and Earnings
    const bookingsResult = await pool.query(`
      SELECT COUNT(*) as total_bookings, COALESCE(SUM(total_price), 0) as total_earnings
      FROM bookings b
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE v.owner_id = $1 AND b.status != 'CANCELLED'
    `, [ownerId]);

    // Active Courts
    const courtsResult = await pool.query(`
      SELECT COUNT(*) as active_courts
      FROM courts c
      JOIN venues v ON c.venue_id = v.id
      WHERE v.owner_id = $1
    `, [ownerId]);

    // Trends: Daily Bookings (Last 30 Days)
    const trendsResult = await pool.query(`
      SELECT DATE(booking_date) as date, COUNT(*) as count
      FROM bookings b
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE v.owner_id = $1 AND b.status != 'CANCELLED'
        AND booking_date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(booking_date)
      ORDER BY DATE(booking_date) ASC
    `, [ownerId]);

    // Earnings Summary: Daily Earnings (Last 30 Days)
    const earningsResult = await pool.query(`
      SELECT DATE(booking_date) as date, SUM(total_price) as sum
      FROM bookings b
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE v.owner_id = $1 AND b.status != 'CANCELLED'
        AND booking_date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(booking_date)
      ORDER BY DATE(booking_date) ASC
    `, [ownerId]);

    // Peak Booking Hours
    const peakHoursResult = await pool.query(`
      SELECT start_time as hour, COUNT(*) as count
      FROM bookings b
      JOIN courts c ON b.court_id = c.id
      JOIN venues v ON c.venue_id = v.id
      WHERE v.owner_id = $1 AND b.status != 'CANCELLED'
      GROUP BY start_time
      ORDER BY start_time ASC
    `, [ownerId]);

    res.json({
      totalBookings: parseInt(bookingsResult.rows[0].total_bookings, 10),
      totalEarnings: parseFloat(bookingsResult.rows[0].total_earnings),
      activeCourts: parseInt(courtsResult.rows[0].active_courts, 10),
      trends: trendsResult.rows.map(row => ({
        date: new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count: parseInt(row.count, 10)
      })),
      earnings: earningsResult.rows.map(row => ({
        date: new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sum: parseFloat(row.sum)
      })),
      peakHours: peakHoursResult.rows.map(row => ({
        hour: row.hour,
        count: parseInt(row.count, 10)
      }))
    });
  } catch (error) {
    console.error('Error fetching owner dashboard:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
