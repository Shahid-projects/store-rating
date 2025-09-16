// server/controllers/storeController.js
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided.' });
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid token.' });
    req.user = decoded;
    next();
  });
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });
  next();
};

const getStats = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [users] = await connection.query('SELECT COUNT(*) as totalUsers FROM users');
    const [stores] = await connection.query('SELECT COUNT(*) as totalStores FROM stores');
    const [ratings] = await connection.query('SELECT COUNT(*) as totalRatings FROM ratings');
    connection.release();
    res.json({
      totalUsers: users[0].totalUsers,
      totalStores: stores[0].totalStores,
      totalRatings: ratings[0].totalRatings,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats.', details: error.message });
  }
};

const addUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  if (!name || !email || !password || !role) return res.status(400).json({ error: 'All fields required.' });
  const validRoles = ['user', 'store-owner', 'admin'];
  if (!validRoles.includes(role)) return res.status(400).json({ error: `Role must be one of: ${validRoles.join(', ')}.` });
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address || null, role]
    );
    connection.release();
    res.status(201).json({ message: 'User added successfully.', userId: result.insertId });
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ error: 'Failed to add user.', details: error.message });
  }
};

const addStore = async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  if (!name || !email || !address || !owner_id) return res.status(400).json({ error: 'All fields required.' });
  try {
    const connection = await pool.getConnection();
    const [owner] = await connection.query('SELECT * FROM users WHERE id = ?', [owner_id]);
    if (owner.length === 0) return res.status(400).json({ error: 'Invalid owner_id. User does not exist.' });
    const [result] = await connection.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id]
    );
    connection.release();
    res.status(201).json({ message: 'Store added successfully.', storeId: result.insertId });
  } catch (error) {
    console.error('Add store error:', error);
    res.status(500).json({ error: 'Failed to add store.', details: error.message });
  }
};

const getUsers = async (req, res) => {
  const { name, email, address, role, sort } = req.query;
  let query = 'SELECT * FROM users WHERE 1=1';
  const params = [];
  if (name) {
    query += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }
  if (email) {
    query += ' AND email LIKE ?';
    params.push(`%${email}%`);
  }
  if (address) {
    query += ' AND address LIKE ?';
    params.push(`%${address}%`);
  }
  if (role) {
    query += ' AND role = ?';
    params.push(role);
  }
  if (sort) {
    query += ' ORDER BY ' + (sort === 'asc' ? 'name ASC' : 'name DESC');
  }
  try {
    const connection = await pool.getConnection();
    const [users] = await connection.query(query, params);
    connection.release();
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users.', details: error.message });
  }
};

const getStores = async (req, res) => {
  const { name, email, address, sort, owner_id } = req.query; // Added owner_id for store-owner dashboard
  
  // Corrected query with no leading whitespace
  let query = `SELECT s.*, AVG(r.rating) as overall_rating, JSON_ARRAYAGG(JSON_OBJECT('user_id', r.user_id, 'rating', r.rating)) as ratings
    FROM stores s
    LEFT JOIN ratings r ON s.id = r.store_id
    WHERE 1=1
  `;
  
  const params = [];
  if (name) {
    query += ' AND s.name LIKE ?';
    params.push(`%${name}%`);
  }
  if (email) {
    query += ' AND s.email LIKE ?';
    params.push(`%${email}%`);
  }
  if (address) {
    query += ' AND s.address LIKE ?';
    params.push(`%${address}%`);
  }
  // Added filter for store owner
  if (owner_id) {
    query += ' AND s.owner_id = ?';
    params.push(owner_id);
  }

  query += ' GROUP BY s.id';
  
  if (sort) {
    query += ' ORDER BY s.name ' + (sort === 'asc' ? 'ASC' : 'DESC');
  }
  
  try {
    const connection = await pool.getConnection();
    const [stores] = await connection.query(query, params);
    connection.release();
    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Failed to fetch stores.', details: error.message });
  }
};

const getUserDetails = async (req, res) => {
  const { id } = req.params;
  try {
    const connection = await pool.getConnection();
    const [users] = await connection.query(
      'SELECT u.*, s.rating as store_rating FROM users u LEFT JOIN stores s ON u.id = s.owner_id WHERE u.id = ?',
      [id]
    );
    if (users.length === 0) return res.status(404).json({ error: 'User not found.' });
    const user = users[0];
    connection.release();
    res.json(user);
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({ error: 'Failed to fetch user details.', details: error.message });
  }
};

const submitRating = async (req, res) => {
  const { store_id, rating } = req.body;
  const user_id = req.user.id; // Get user ID from the verified token

  if (!store_id || !rating) {
    return res.status(400).json({ error: 'Store ID and rating are required.' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }

  try {
    const connection = await pool.getConnection();
    // Use INSERT ... ON DUPLICATE KEY UPDATE to handle both new and existing ratings
    // This requires a UNIQUE index on (user_id, store_id) in your ratings table
    // CORRECTED: Removed leading whitespace from the query string
    const query = `INSERT INTO ratings (user_id, store_id, rating, created_at, updated_at) 
      VALUES (?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE rating = VALUES(rating), updated_at = NOW()`;
      
    await connection.query(query, [user_id, store_id, rating]);
    connection.release();
    res.status(200).json({ message: 'Rating submitted successfully.' });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ error: 'Failed to submit rating.', details: error.message });
  }
};

// ADDED: New controller function to fetch ratings for a specific store
const getRatingsForStore = async (req, res) => {
  const { storeId } = req.params;

  try {
    const connection = await pool.getConnection();
    const query = `
      SELECT r.id, r.rating, r.updated_at, u.name as user_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.updated_at DESC
    `;
    const [ratings] = await connection.query(query, [storeId]);
    connection.release();
    res.json(ratings);
  } catch (error)
  {
    console.error('Get ratings for store error:', error);
    res.status(500).json({ error: 'Failed to fetch ratings for the store.', details: error.message });
  }
};


// MODIFIED: Added getRatingsForStore to exports
module.exports = { verifyToken, adminOnly, getStats, addUser, addStore, getUsers, getStores, getUserDetails, submitRating, getRatingsForStore };