const express = require('express');
const router = express.Router();
const { getPublicStats } = require('../controllers/stats.controller');

// Public route
router.get('/public', getPublicStats);

module.exports = router;

