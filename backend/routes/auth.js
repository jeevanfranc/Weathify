const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcrypt');
const jwt      = require('jsonwebtoken');
const { query }= require('../config/database');

// Add this if it's missing!

/* eslint-disable-next-line no-unused-vars */
const { body, validationResult } = require('express-validator');

// const SALT_ROUNDS = 10;

router.use((req, res, next) => {
  // Override res.sendFile to prevent accidental HTML responses

  /* eslint-disable no-unused-vars*/
  const originalSendFile = res.sendFile.bind(res);
  res.sendFile = function(...args) {
    console.warn('[Auth Route] Attempted to send file instead of JSON:', args);
    return res.status(500).json({ error: 'Server misconfiguration' });
  };
  next();
});


// ============================================================
// REGISTER NEW USER
// ============================================================
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, full_name } = req.body;

    // ── Manual validation ────────────────────────────────────
    const errors = [];

    if (!username || username.trim().length < 3 || username.trim().length > 30) {
      errors.push('Username must be 3-30 characters');
    }

    if (username && !/^[a-zA-Z0-9_-]+$/.test(username)) {
      errors.push('Username can only contain letters, numbers, - and _');
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Valid email required');
    }

    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }

    if (errors.length > 0) {
      console.log('[Register] Validation errors:', errors);
      return res.status(400).json({ error: errors[0], fields: errors });
    }

    // ── Check existing username ──────────────────────────────
    const existingUser = await query(
      'SELECT id FROM users WHERE LOWER(username) = LOWER($1)',
      [username.trim()]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    // ── Check existing email ─────────────────────────────────
    const existingEmail = await query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
      [email.trim()]
    );

    if (existingEmail.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // ── Hash password ────────────────────────────────────────
    // CRITICAL: Ensure bcrypt is imported at top of file
    const bcrypt = require('bcrypt');
    const SALT_ROUNDS = 10;
    
    console.log('[Register] Hashing password...');
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    console.log('[Register] Password hashed successfully');

    // ── Insert user ──────────────────────────────────────────
    const result = await query(
      `INSERT INTO users (username, email, password_hash, full_name, is_active)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id, username, email, full_name, created_at`,
      [
        username.trim().toLowerCase(),
        email.trim().toLowerCase(),
        password_hash,  // ← CRITICAL: Must be hashed password
        full_name?.trim() || null,
      ]
    );

    if (result.rows.length === 0) {
      throw new Error('Database insert failed');
    }

    const user = result.rows[0];

    // ── Generate token ───────────────────────────────────────
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // ── Set cookie ───────────────────────────────────────────
    res.cookie('token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge:   7 * 24 * 60 * 60 * 1000,
      path:     '/',
    });

    // ── Update last_login ────────────────────────────────────
    await query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // ── SUCCESS RESPONSE (MUST BE JSON) ──────────────────────
    return res.status(201).json({
      success: true,
      user: {
        id:        user.id,
        username:  user.username,
        email:     user.email,
        full_name: user.full_name,
      },
    });

  } catch (error) {
     if (error.code === 'ECONNREFUSED') {
      return res.status(500).json({ 
        error: 'Database connection failed. Server may be starting up.',
        hint: 'Wait a moment and try again. Contact admin if problem persists.',
      });
    }

    if (error.code === '3D000') {
      return res.status(500).json({ 
        error: 'Database does not exist.',
        hint: 'Run: sudo -u postgres psql -c "CREATE DATABASE weathify_db;"',
      });
    }

    if (error.code === '42P01') {
      return res.status(500).json({ 
        error: 'Database tables not initialized.',
        hint: 'Run migration: psql -U postgres -d weathify_db -f database/schema.sql',
      });
    }

    if (error.code === '42703') {
      return res.status(500).json({ 
        error: 'Database schema outdated.',
        hint: 'Run migration: psql -U postgres -d weathify_db -f database/reconcile_auth.sql',
      });
    }

    if (error.code === '23505') {
      return res.status(409).json({ 
        error: 'Username or email already exists',
      });
    }

    // Generic error
    return res.status(500).json({ 
      error: 'Registration failed. Check server logs.',
      debug: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});
// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      console.log('[Login] Missing credentials');
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Find user
    const result = await query(
      `SELECT id, username, email, password_hash, full_name, is_active
       FROM users
       WHERE LOWER(username) = LOWER($1)`,
      [username.trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const user = result.rows[0];

    // Check if active
    if (!user.is_active) {
      console.log('[Login] Account disabled');
      return res.status(403).json({ error: 'Account is disabled' });
    }

    // Check password hash exists
    if (!user.password_hash) {
      console.error('[Login] ✗ No password hash for user');
      return res.status(500).json({ 
        error: 'Account misconfigured. Please contact support.',
      });
    }

    // Verify password
    const bcrypt = require('bcrypt');
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      console.log('[Login] Invalid password');
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Generate token
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge:   7 * 24 * 60 * 60 * 1000,
      path:     '/',
    });

    // Update last login
    await query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // ── CRITICAL: MUST return JSON, NOT redirect ────────────
    return res.status(200).json({
      success: true,
      user: {
        id:        user.id,
        username:  user.username,
        email:     user.email,
        full_name: user.full_name,
      },
    });

  } catch (error) {
    console.error('[Login] Failed (500)');
    return res.status(500).json({ 
      error: 'Login failed. Check server logs.',
      debug: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});
// GET CURRENT USER (/auth/me)
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.token || req.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      console.error('[/auth/me] Authentication failed (401)');
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const result = await query(
      `SELECT id, username, email, full_name, created_at, last_login
       FROM users
       WHERE id = $1 AND is_active = true`,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    return res.json({ user: result.rows[0] });

  } catch {
    console.error('[/auth/me] Request failed (500)');
    return res.status(500).json({ error: 'Server error' });
  }
});

// LOGOUT
router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path:     '/',
  });
  return res.json({ success: true, message: 'Logged out' });
});

// ADMIN LOGIN 
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const result = await query('SELECT * FROM admins WHERE username = $1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];
    const validPassword = await bcrypt.compare(password, admin.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await query('UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [admin.id]);

    const token = jwt.sign(
      { adminId: admin.id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.cookie('adminToken', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge:   28800000,
      path:     '/',
    });

    return res.json({
      success: true,
      admin: { id: admin.id, username: admin.username, email: admin.email, role: admin.role },
      token,
    });
  } catch {
    console.error('[Admin login] Failed (500)');
    return res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/admin/logout', (req, res) => {
  res.clearCookie('adminToken', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path:     '/',
  });
  return res.json({ success: true });
});

router.get('/admin/me', async (req, res) => {
  try {
    const token = req.cookies?.adminToken || req.headers?.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Not authenticated' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query('SELECT id, username, email, role FROM admins WHERE id = $1', [decoded.adminId]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Admin not found' });

    return res.json({ admin: result.rows[0] });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;