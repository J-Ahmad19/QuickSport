import { Request, Response } from 'express';
import pool from '../config/db.js';

export const getVenues = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, sport, minPrice, maxPrice, minRating, venueType, page = '1', limit = '10' } = req.query;
    
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Use a subquery for average rating and min starting price
    let query = `
      SELECT v.*, 
        (SELECT COALESCE(AVG(rating), 0) FROM reviews r WHERE r.venue_id = v.id) as avg_rating,
        (SELECT COALESCE(MIN(price_per_hour), 0) FROM courts c WHERE c.venue_id = v.id) as starting_price
      FROM venues v
      WHERE v.approval_status = $1
    `;
    const values: any[] = ['APPROVED'];
    let valueIndex = 2;

    if (search) {
      query += ` AND v.name ILIKE $${valueIndex}`;
      values.push(`%${search}%`);
      valueIndex++;
    }

    if (sport) {
      query += ` AND $${valueIndex} = ANY(v.sports_supported)`;
      values.push(sport);
      valueIndex++;
    }

    if (venueType) { // 'Indoor' or 'Outdoor'
      query += ` AND $${valueIndex} = ANY(v.amenities)`;
      values.push(venueType);
      valueIndex++;
    }

    // Wrap the query to filter by calculated fields
    let wrappedQuery = `SELECT * FROM (${query}) as subquery WHERE 1=1`;
    let countQuery = `SELECT COUNT(*) FROM (${query}) as subquery WHERE 1=1`;

    if (minPrice) {
      wrappedQuery += ` AND starting_price >= $${valueIndex}`;
      countQuery += ` AND starting_price >= $${valueIndex}`;
      values.push(minPrice);
      valueIndex++;
    }

    if (maxPrice) {
      wrappedQuery += ` AND starting_price <= $${valueIndex}`;
      countQuery += ` AND starting_price <= $${valueIndex}`;
      values.push(maxPrice);
      valueIndex++;
    }

    if (minRating) {
      wrappedQuery += ` AND avg_rating >= $${valueIndex}`;
      countQuery += ` AND avg_rating >= $${valueIndex}`;
      values.push(minRating);
      valueIndex++;
    }

    wrappedQuery += ` ORDER BY avg_rating DESC, name ASC LIMIT $${valueIndex} OFFSET $${valueIndex + 1}`;
    const paginatedValues = [...values, limitNum, offset];

    const [countResult, result] = await Promise.all([
      pool.query(countQuery, values),
      pool.query(wrappedQuery, paginatedValues)
    ]);
    
    const totalItems = parseInt(countResult.rows[0].count, 10);
    const totalPages = Math.ceil(totalItems / limitNum);

    // We can also fetch the primary photo for each venue
    const venues = await Promise.all(result.rows.map(async (venue) => {
      // In the absence of a true primary photo system, we grab any photo
      const photosResult = await pool.query('SELECT photo_url FROM venue_photos WHERE venue_id = $1 LIMIT 1', [venue.id]);
      const primaryPhoto = photosResult.rows.length > 0 ? photosResult.rows[0].photo_url : null;
      return { 
        ...venue, 
        primaryPhoto,
        avg_rating: parseFloat(venue.avg_rating).toFixed(1),
        starting_price: parseFloat(venue.starting_price)
      };
    }));

    res.json({
      venues,
      pagination: {
        totalItems,
        totalPages,
        currentPage: pageNum,
        limit: limitNum
      }
    });
  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getVenueById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Basic UUID format validation to prevent Postgres crash on invalid syntax
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id as string)) {
      res.status(404).json({ message: 'Venue not found (Invalid ID format)' });
      return;
    }
    
    // Fetch venue details
    const venueResult = await pool.query('SELECT * FROM venues WHERE id = $1', [id]);
    const venue = venueResult.rows[0];

    if (!venue) {
      res.status(404).json({ message: 'Venue not found' });
      return;
    }

    // Fetch photos
    const photosResult = await pool.query('SELECT * FROM venue_photos WHERE venue_id = $1', [id]);
    
    // Fetch courts
    const courtsResult = await pool.query('SELECT * FROM courts WHERE venue_id = $1', [id]);

    // Fetch reviews
    const reviewsResult = await pool.query(`
      SELECT r.*, u.full_name, u.avatar_url 
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.venue_id = $1
      ORDER BY r.created_at DESC
    `, [id]);

    res.json({
      ...venue,
      photos: photosResult.rows,
      courts: courtsResult.rows,
      reviews: reviewsResult.rows,
    });
  } catch (error) {
    console.error('Error fetching venue details:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getVenueSlots = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { date } = req.query; // format: YYYY-MM-DD

    if (!date) {
      res.status(400).json({ message: 'Date is required' });
      return;
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id as string)) {
      res.status(400).json({ message: 'Invalid Venue ID format' });
      return;
    }

    // Fetch all courts for this venue
    const courtsResult = await pool.query('SELECT id, name, price_per_hour, sport_type FROM courts WHERE venue_id = $1', [id]);
    
    // For each court, fetch available slots for the given date
    // We check `time_slots` or we generate slots based on operating hours and filter out booked ones.
    // Based on the schema, time_slots table exists for explicit slots or maintenance.
    // Let's get booked slots for that date.
    
    const bookedSlotsResult = await pool.query(`
      SELECT court_id, start_time, end_time 
      FROM bookings 
      WHERE court_id IN (SELECT id FROM courts WHERE venue_id = $1)
      AND booking_date = $2
      AND status != 'CANCELLED'
    `, [id, date]);

    const bookingsByCourt = bookedSlotsResult.rows.reduce((acc: any, booking: any) => {
      if (!acc[booking.court_id]) acc[booking.court_id] = [];
      acc[booking.court_id].push(booking);
      return acc;
    }, {});

    const courtsWithAvailability = courtsResult.rows.map(court => {
      return {
        ...court,
        bookings: bookingsByCourt[court.id] || []
      };
    });

    res.json(courtsWithAvailability);
  } catch (error) {
    console.error('Error fetching venue slots:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
