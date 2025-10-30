const Book = require('../models/Book.model');
const User = require('../models/User.model');
const Section = require('../models/Section.model');

// @desc    Get public statistics for home page
// @route   GET /api/stats/public
// @access  Public
exports.getPublicStats = async (req, res) => {
  try {
    // Count active users
    const activeMembers = await User.countDocuments({ 
      role: 'user', 
      isActive: true 
    });

    // Count available books (sum of all availableCopies)
    const availableBooksResult = await Book.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$availableCopies' } } }
    ]);
    const availableBooks = availableBooksResult[0]?.total || 0;

    // Count total books
    const totalBooks = await Book.countDocuments({ isActive: true });

    // Count sections
    const totalSections = await Section.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      stats: {
        activeMembers,
        availableBooks,
        totalBooks,
        totalSections
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching public statistics',
      error: error.message
    });
  }
};

module.exports = exports;

