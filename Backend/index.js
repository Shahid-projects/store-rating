// server/index.js
const express = require('express');
const cors = require('cors');
const authRoutes = require('./middleware/routes/authRoutes');
const dotenv = require('dotenv');
const db = require('./config/db');

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173', // Adjust this to your frontend URL
  methods: ['GET', 'POST'],
  credentials: true
}));

// Routes
app.use('/api/auth', authRoutes);

// Database connection test on startup
const testDatabaseConnection = async () => {
  try {
    const connection = await db.getConnection();
    connection.release();
    console.log('Successfully connected to the database.');
  } catch (err) {
    console.error('Database connection failed:', err);
  }
};

testDatabaseConnection();

// Start server
const PORT = process.env.PORT || 7001;
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});