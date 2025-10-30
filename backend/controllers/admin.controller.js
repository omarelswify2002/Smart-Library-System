const User = require('../models/User.model');
const Book = require('../models/Book.model');
const BorrowLog = require('../models/BorrowLog.model');
const Section = require('../models/Section.model');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    // Total counts
    const totalBooks = await Book.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments({ role: 'user', isActive: true });
    const totalSections = await Section.countDocuments({ isActive: true });

    // Borrow statistics
    const activeBorrows = await BorrowLog.countDocuments({ 
      status: { $in: ['active', 'late'] } 
    });
    
    const totalBorrows = await BorrowLog.countDocuments();
    
    const overdueBorrows = await BorrowLog.countDocuments({
      status: { $in: ['active', 'late'] },
      dueDate: { $lt: new Date() }
    });

    // Books availability
    const availableBooks = await Book.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$availableCopies' } } }
    ]);

    const borrowedBooks = await Book.aggregate([
      { $match: { isActive: true } },
      { 
        $group: { 
          _id: null, 
          total: { $sum: { $subtract: ['$totalCopies', '$availableCopies'] } } 
        } 
      }
    ]);

    // Most borrowed books
    const mostBorrowedBooks = await Book.find({ isActive: true })
      .sort({ totalBorrows: -1 })
      .limit(5)
      .select('title author totalBorrows coverImage');

    // Top rated books
    const topRatedBooks = await Book.find({ isActive: true, totalReviews: { $gt: 0 } })
      .sort({ averageRating: -1 })
      .limit(5)
      .select('title author averageRating totalReviews coverImage');

    // Recent borrows
    const recentBorrows = await BorrowLog.find()
      .sort({ borrowDate: -1 })
      .limit(10)
      .populate('user', 'name email')
      .populate('book', 'title author');

    // Borrows by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const borrowsByMonth = await BorrowLog.aggregate([
      {
        $match: {
          borrowDate: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$borrowDate' },
            month: { $month: '$borrowDate' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Section statistics
    const sectionStats = await Section.aggregate([
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: 'section',
          as: 'books'
        }
      },
      {
        $project: {
          name: 1,
          color: 1,
          booksCount: { $size: '$books' }
        }
      },
      {
        $sort: { booksCount: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        overview: {
          totalBooks,
          totalUsers,
          totalSections,
          activeBorrows,
          totalBorrows,
          overdueBorrows,
          availableBooks: availableBooks[0]?.total || 0,
          borrowedBooks: borrowedBooks[0]?.total || 0
        },
        mostBorrowedBooks,
        topRatedBooks,
        recentBorrows,
        borrowsByMonth,
        sectionStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// @desc    Get system reports
// @route   GET /api/admin/reports
// @access  Private/Admin
exports.getReports = async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;

    let report = {};

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    switch (type) {
      case 'borrows':
        report = await BorrowLog.find(
          dateFilter.$gte || dateFilter.$lte ? { borrowDate: dateFilter } : {}
        )
          .populate('user', 'name email')
          .populate('book', 'title author isbn')
          .sort({ borrowDate: -1 });
        break;

      case 'overdue':
        report = await BorrowLog.find({
          status: { $in: ['active', 'late'] },
          dueDate: { $lt: new Date() }
        })
          .populate('user', 'name email phone')
          .populate('book', 'title author')
          .sort({ dueDate: 1 });
        break;

      case 'users':
        report = await User.find({ role: 'user' })
          .select('-password')
          .sort({ createdAt: -1 });
        break;

      case 'books':
        report = await Book.find()
          .populate('section', 'name')
          .sort({ createdAt: -1 });
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type'
        });
    }

    res.status(200).json({
      success: true,
      type,
      count: report.length,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating report',
      error: error.message
    });
  }
};

// @desc    Export data to CSV
// @route   GET /api/admin/export/:type
// @access  Private/Admin
exports.exportData = async (req, res) => {
  try {
    const { type } = req.params;

    let data = [];
    let headers = [];

    switch (type) {
      case 'books':
        data = await Book.find().populate('section', 'name');
        headers = ['Title', 'Author', 'ISBN', 'Section', 'Total Copies', 'Available', 'Total Borrows', 'Rating'];
        break;

      case 'users':
        data = await User.find({ role: 'user' }).select('-password');
        headers = ['Name', 'Email', 'Phone', 'Active Borrows', 'Created At'];
        break;

      case 'borrows':
        data = await BorrowLog.find()
          .populate('user', 'name email')
          .populate('book', 'title author');
        headers = ['User', 'Book', 'Borrow Date', 'Due Date', 'Return Date', 'Status'];
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid export type'
        });
    }

    // Convert to CSV format
    let csv = headers.join(',') + '\n';

    data.forEach(item => {
      let row = [];
      switch (type) {
        case 'books':
          row = [
            `"${item.title}"`,
            `"${item.author}"`,
            item.isbn || 'N/A',
            `"${item.section?.name || 'N/A'}"`,
            item.totalCopies,
            item.availableCopies,
            item.totalBorrows,
            item.averageRating
          ];
          break;

        case 'users':
          row = [
            `"${item.name}"`,
            item.email,
            item.phone || 'N/A',
            item.getActiveBorrowsCount(),
            item.createdAt.toISOString().split('T')[0]
          ];
          break;

        case 'borrows':
          row = [
            `"${item.user?.name || 'N/A'}"`,
            `"${item.book?.title || 'N/A'}"`,
            item.borrowDate.toISOString().split('T')[0],
            item.dueDate.toISOString().split('T')[0],
            item.returnDate ? item.returnDate.toISOString().split('T')[0] : 'Not Returned',
            item.status
          ];
          break;
      }
      csv += row.join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${type}-export-${Date.now()}.csv`);
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error exporting data',
      error: error.message
    });
  }
};

