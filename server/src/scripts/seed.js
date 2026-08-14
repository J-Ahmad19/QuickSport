import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function seed() {
  try {
    console.log('Seeding test venue...');
    
    // Create a dummy admin/owner user for the venue (if not exists)
    const userRes = await pool.query(`
      INSERT INTO users (email, password_hash, full_name, role, is_verified)
      VALUES ('owner@quicksport.com', 'hashedpassword', 'Test Owner', 'FACILITY_OWNER', true)
      ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
      RETURNING id
    `);
    const ownerId = userRes.rows[0].id;

    // Insert a venue
    const venueRes = await pool.query(`
      INSERT INTO venues (owner_id, name, description, address, short_location, sports_supported, amenities, approval_status)
      VALUES (
        $1, 
        'Skyline Badminton Arena', 
        'Premium badminton courts with professional synthetic flooring and excellent lighting.', 
        '123 Sports Avenue, Downtown, City', 
        'Downtown', 
        ARRAY['Badminton'], 
        ARRAY['Parking', 'Locker Room', 'Water Cooler'], 
        'APPROVED'
      )
      RETURNING id
    `, [ownerId]);
    const venueId = venueRes.rows[0].id;

    // Insert photos
    await pool.query(`
      INSERT INTO venue_photos (venue_id, photo_url, is_primary)
      VALUES 
      ($1, 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=60', true),
      ($1, 'https://images.unsplash.com/photo-1610486842795-30fa96a32d18?w=800&auto=format&fit=crop&q=60', false)
    `, [venueId]);

    // Insert courts
    await pool.query(`
      INSERT INTO courts (venue_id, name, sport_type, price_per_hour, operating_start, operating_end)
      VALUES 
      ($1, 'Court 1', 'Badminton', 25.00, '08:00', '22:00'),
      ($1, 'Court 2', 'Badminton', 25.00, '08:00', '22:00')
    `, [venueId]);

    console.log('Successfully seeded database!');
    console.log('--- TEST DATA ---');
    console.log('Venue ID:', venueId);
    console.log('Please copy this UUID to navigate to /venue/' + venueId);
  } catch (error) {
    console.error('Error seeding:', error);
  } finally {
    pool.end();
  }
}

seed();
