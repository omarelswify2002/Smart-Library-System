const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getAllSections,
  getSectionById,
  createSection,
  updateSection,
  deleteSection
} = require('../controllers/section.controller');

// Validation rules
const sectionValidation = [
  body('name').trim().notEmpty().withMessage('Section name is required'),
  body('description').optional().trim(),
  validate
];

// Public routes
router.get('/', getAllSections);
router.get('/:id', getSectionById);

// Admin routes
router.post('/', protect, authorize('admin'), sectionValidation, createSection);
router.put('/:id', protect, authorize('admin'), updateSection);
router.delete('/:id', protect, authorize('admin'), deleteSection);

module.exports = router;

