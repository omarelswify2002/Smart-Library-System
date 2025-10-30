const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getDashboardStats,
  getReports,
  exportData
} = require('../controllers/admin.controller');

// All routes are admin only
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/reports', getReports);
router.get('/export/:type', exportData);

module.exports = router;

