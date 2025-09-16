// server/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { register, login } = require('../../controllers/authController');
// MODIFIED: Imported the new getRatingsForStore function
const { verifyToken, adminOnly, getStats, addUser, addStore, getUsers, getStores, getUserDetails, submitRating, getRatingsForStore } = require('../../controllers/storeController');

router.post('/register', register);
router.post('/login', login);

// Admin Routes
router.get('/stats', verifyToken, adminOnly, getStats);
router.post('/users', verifyToken, adminOnly, addUser);
router.post('/stores', verifyToken, adminOnly, addStore);
router.get('/users', verifyToken, adminOnly, getUsers);
router.get('/users/:id', verifyToken, adminOnly, getUserDetails);

// General Authenticated Routes
router.get('/stores', verifyToken, getStores);

// Rating Routes
router.post('/ratings', verifyToken, submitRating);
// ADDED: New route for store owners to fetch ratings for their store
router.get('/ratings/store/:storeId', verifyToken, getRatingsForStore);

module.exports = router;