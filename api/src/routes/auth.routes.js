const express = require('express');
const { login, getMe } = require('../controllers/auth.controller');
const { authRequired } = require('../middlewares/auth.middleware');

const router = express.Router();

// Public routes
router.post('/login', login);

// Protected routes
router.get('/me', authRequired, getMe);

module.exports = router;