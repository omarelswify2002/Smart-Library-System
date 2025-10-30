const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  borrowBook,
  returnBook,
  getMyBorrows,
  getAllBorrows,
  getOverdueBorrows
} = require('../controllers/borrow.controller');

// Validation rules
const borrowValidation = [
  body('bookId').notEmpty().withMessage('Book ID is required'),
  validate
];

// User routes
router.post('/', protect, borrowValidation, borrowBook);
router.put('/:id/return', protect, returnBook);
router.get('/my-borrows', protect, getMyBorrows);

// Admin routes
router.get('/', protect, authorize('admin'), getAllBorrows);
router.get('/overdue', protect, authorize('admin'), getOverdueBorrows);

module.exports = router;

