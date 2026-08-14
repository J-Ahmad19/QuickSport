import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// Helper to generate a 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, full_name, role, avatar_url } = req.body;

    if (!email || !password || !full_name) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    let userRole = role || 'USER';
    if (!['USER', 'FACILITY_OWNER', 'ADMIN'].includes(userRole)) {
      userRole = 'USER';
    }

    const userCheck = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      res.status(409).json({ message: 'Email already exists' });
      return;
    }

    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const otpCode = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60000); // 10 minutes from now

    const newUser = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, avatar_url, role, otp_code, otp_expires_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id, email, full_name, role, avatar_url, otp_code`,
      [email, password_hash, full_name, avatar_url, userRole, otpCode, otpExpiresAt]
    );

    const user = newUser.rows[0];
    
    // In a real app, send this OTP via Email here.
    console.log(`\n\n=== OTP for ${user.email} is: ${user.otp_code} ===\n\n`);
    
    // Remove otp_code from response for security in production, but leaving it for easier dev testing if needed
    delete user.otp_code;

    res.status(201).json({
      message: 'Registration successful. Please verify your OTP.',
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

export const verifyOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ message: 'Email and OTP are required' });
      return;
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (user.is_verified) {
      res.status(400).json({ message: 'User is already verified' });
      return;
    }

    if (user.otp_code !== otp) {
      res.status(401).json({ message: 'Invalid OTP code' });
      return;
    }

    if (new Date() > new Date(user.otp_expires_at)) {
      res.status(401).json({ message: 'OTP has expired. Please request a new one.' });
      return;
    }

    // Mark user as verified, clear OTP
    await pool.query(
      'UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expires_at = NULL WHERE id = $1',
      [user.id]
    );

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    delete user.password_hash;
    delete user.otp_code;
    delete user.otp_expires_at;
    user.is_verified = true;

    res.json({
      message: 'OTP verified successfully',
      token,
      user
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ message: 'Server error during OTP verification' });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Missing email or password' });
      return;
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    if (!user.is_verified) {
      res.status(403).json({ message: 'Please verify your account first', unverified: true });
      return;
    }

    if (user.is_banned) {
      res.status(403).json({ message: 'This account has been banned' });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Don't send back password hash or sensitive info
    delete user.password_hash;
    delete user.otp_code;
    delete user.otp_expires_at;

    res.json({
      message: 'Login successful',
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ message: 'Email is required' });
      return;
    }

    const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      // Don't leak whether the email exists, just return success
      res.json({ message: 'If that email exists, an OTP has been sent' });
      return;
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    await pool.query(
      'UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE email = $3',
      [otp, expiresAt, email]
    );

    // Mock sending email
    console.log(`\n=== PASSWORD RESET OTP for ${email} is: ${otp} ===\n`);

    res.json({ message: 'If that email exists, an OTP has been sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error during forgot password' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    const userResult = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      res.status(400).json({ message: 'Invalid OTP or email' });
      return;
    }

    const user = userResult.rows[0];

    if (user.otp_code !== otp || !user.otp_expires_at || new Date() > new Date(user.otp_expires_at)) {
      res.status(400).json({ message: 'Invalid or expired OTP' });
      return;
    }

    // Hash new password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    await pool.query(
      'UPDATE users SET password_hash = $1, otp_code = NULL, otp_expires_at = NULL WHERE email = $2',
      [passwordHash, email]
    );

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error during password reset' });
  }
};
