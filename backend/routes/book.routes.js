const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  addReview,
  getRecommendations
} = require('../controllers/book.controller');

// Validation rules
const bookValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('section').notEmpty().withMessage('Section is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('publishYear').isInt({ min: 1000 }).withMessage('Valid publish year is required'),
  body('totalCopies').isInt({ min: 1 }).withMessage('Total copies must be at least 1'),
  validate
];

const reviewValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim(),
  validate
];

// Public routes
router.get('/', getAllBooks);
router.get('/:id', getBookById);
router.get('/:id/recommendations', getRecommendations);

// Protected routes
router.post('/:id/reviews', protect, reviewValidation, addReview);

// Admin routes
router.post('/', protect, authorize('admin'), upload.single('coverImage'), bookValidation, createBook);
router.put('/:id', protect, authorize('admin'), upload.single('coverImage'), updateBook);
router.delete('/:id', protect, authorize('admin'), deleteBook);

module.exports = router;

