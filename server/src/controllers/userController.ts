import { Response } from 'express';
import bcrypt from 'bcrypt';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import pool from '../config/db.js';

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    
    const result = await pool.query(`
      SELECT id, email, full_name, avatar_url, role, is_verified, created_at 
      FROM users 
      WHERE id = $1
    `, [userId]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { full_name, email, old_password, new_password, avatar_url } = req.body;

    // Fetch current user
    const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
    const user = userResult.rows[0];

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    let query = 'UPDATE users SET updated_at = NOW()';
    const values: any[] = [];
    let valueIndex = 1;

    if (full_name && full_name !== user.full_name) {
      query += `, full_name = $${valueIndex++}`;
      values.push(full_name);
    }

    if (email && email !== user.email) {
      // Check if new email is taken
      const emailCheck = await pool.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, userId]);
      if (emailCheck.rows.length > 0) {
        res.status(409).json({ message: 'Email already in use' });
        return;
      }
      query += `, email = $${valueIndex++}`;
      values.push(email);
    }

    if (avatar_url !== undefined) {
      query += `, avatar_url = $${valueIndex++}`;
      values.push(avatar_url);
    }

    if (old_password && new_password) {
      const validPassword = await bcrypt.compare(old_password, user.password_hash);
      if (!validPassword) {
        res.status(401).json({ message: 'Incorrect old password' });
        return;
      }
      const saltRounds = 10;
      const hashedNew = await bcrypt.hash(new_password, saltRounds);
      query += `, password_hash = $${valueIndex++}`;
      values.push(hashedNew);
    }

    if (values.length === 0) {
      res.status(400).json({ message: 'No changes provided' });
      return;
    }

    query += ` WHERE id = $${valueIndex} RETURNING id, email, full_name, avatar_url, role`;
    values.push(userId);

    const updated = await pool.query(query, values);

    res.json({
      message: 'Profile updated successfully',
      user: updated.rows[0]
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
