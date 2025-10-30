const Section = require('../models/Section.model');
const Book = require('../models/Book.model');

// @desc    Get all sections
// @route   GET /api/sections
// @access  Public
exports.getAllSections = async (req, res) => {
  try {
    const { isActive } = req.query;
    
    const query = {};
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const sections = await Section.find(query).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: sections.length,
      sections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching sections',
      error: error.message
    });
  }
};

// @desc    Get single section
// @route   GET /api/sections/:id
// @access  Public
exports.getSectionById = async (req, res) => {
  try {
    const section = await Section.findById(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    // Get books in this section
    const books = await Book.find({ section: section._id, isActive: true })
      .select('title author coverImage averageRating')
      .limit(12);

    res.status(200).json({
      success: true,
      section,
      books
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching section',
      error: error.message
    });
  }
};

// @desc    Create section
// @route   POST /api/sections
// @access  Private/Admin
exports.createSection = async (req, res) => {
  try {
    const { name, description, icon, color } = req.body;

    // Check if section already exists
    const existingSection = await Section.findOne({ name });
    if (existingSection) {
      return res.status(400).json({
        success: false,
        message: 'Section with this name already exists'
      });
    }

    const section = await Section.create({
      name,
      description,
      icon,
      color
    });

    res.status(201).json({
      success: true,
      message: 'Section created successfully',
      section
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating section',
      error: error.message
    });
  }
};

// @desc    Update section
// @route   PUT /api/sections/:id
// @access  Private/Admin
exports.updateSection = async (req, res) => {
  try {
    const section = await Section.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Section updated successfully',
      section
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating section',
      error: error.message
    });
  }
};

// @desc    Delete section
// @route   DELETE /api/sections/:id
// @access  Private/Admin
exports.deleteSection = async (req, res) => {
  try {
    const section = await Section.findById(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    // Check if section has books
    const booksCount = await Book.countDocuments({ section: section._id });
    if (booksCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete section with ${booksCount} books. Please reassign or delete the books first.`
      });
    }

    await section.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Section deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting section',
      error: error.message
    });
  }
};

