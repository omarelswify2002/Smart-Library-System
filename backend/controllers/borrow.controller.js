const BorrowLog = require('../models/BorrowLog.model');
const Book = require('../models/Book.model');
const User = require('../models/User.model');
const Notification = require('../models/Notification.model');
const { sendEmail, emailTemplates } = require('../utils/email.util');

// @desc    Borrow a book
// @route   POST /api/borrows
// @access  Private
exports.borrowBook = async (req, res) => {
  try {
    const { bookId, borrowDays: customBorrowDays } = req.body;
    const userId = req.user.id;

    // Check if book exists and is available
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    if (!book.isAvailable()) {
      return res.status(400).json({
        success: false,
        message: 'Book is not available for borrowing'
      });
    }

    // Check if user already has this book borrowed
    const existingBorrow = await BorrowLog.findOne({
      user: userId,
      book: bookId,
      status: { $in: ['active', 'late'] }
    });

    if (existingBorrow) {
      return res.status(400).json({
        success: false,
        message: 'You have already borrowed this book'
      });
    }

    // Check user's active borrows limit (e.g., max 5 books)
    const activeBorrows = await BorrowLog.countDocuments({
      user: userId,
      status: { $in: ['active', 'late'] }
    });

    if (activeBorrows >= 5) {
      return res.status(400).json({
        success: false,
        message: 'You have reached the maximum borrowing limit (5 books)'
      });
    }

    // Calculate due date with custom or default duration
    const defaultBorrowDays = parseInt(process.env.DEFAULT_BORROW_DAYS) || 14;
    const maxBorrowDays = parseInt(process.env.MAX_BORROW_DAYS) || 30;

    // Validate custom borrow days
    let borrowDays = defaultBorrowDays;
    if (customBorrowDays) {
      const parsedDays = parseInt(customBorrowDays);
      if (isNaN(parsedDays) || parsedDays < 1) {
        return res.status(400).json({
          success: false,
          message: 'Borrow duration must be at least 1 day'
        });
      }
      if (parsedDays > maxBorrowDays) {
        return res.status(400).json({
          success: false,
          message: `Borrow duration cannot exceed ${maxBorrowDays} days`
        });
      }
      borrowDays = parsedDays;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + borrowDays);

    // Create borrow log
    const borrowLog = await BorrowLog.create({
      user: userId,
      book: bookId,
      dueDate
    });

    // Update book available copies
    book.availableCopies -= 1;
    book.totalBorrows += 1;
    await book.save();

    // Update user's borrowed books
    const user = await User.findById(userId);
    user.borrowedBooks.push({
      book: bookId,
      borrowDate: borrowLog.borrowDate,
      dueDate: borrowLog.dueDate,
      status: 'active'
    });
    await user.save();

    // Create notification
    const notification = await Notification.create({
      user: userId,
      type: 'borrow',
      title: 'Book Borrowed Successfully',
      message: `You have successfully borrowed "${book.title}"`,
      relatedBook: bookId,
      relatedBorrow: borrowLog._id
    });

    // Send email confirmation
    const emailContent = emailTemplates.borrowConfirmation(
      user.name,
      book.title,
      dueDate
    );
    await sendEmail({
      to: user.email,
      ...emailContent
    });

    // Emit socket events
    const io = req.app.get('io');
    if (io) {
      // Emit general notification
      io.to(userId.toString()).emit('notification', {
        _id: notification._id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        isRead: false,
        createdAt: notification.createdAt
      });

      // Emit specific borrow success event
      io.to(userId.toString()).emit('borrowSuccess', {
        book: book.title,
        dueDate
      });
    }

    const populatedBorrow = await BorrowLog.findById(borrowLog._id)
      .populate('book', 'title author coverImage')
      .populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
      borrow: populatedBorrow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error borrowing book',
      error: error.message
    });
  }
};

// @desc    Return a book
// @route   PUT /api/borrows/:id/return
// @access  Private
exports.returnBook = async (req, res) => {
  try {
    const borrowLog = await BorrowLog.findById(req.params.id)
      .populate('book')
      .populate('user');

    if (!borrowLog) {
      return res.status(404).json({
        success: false,
        message: 'Borrow record not found'
      });
    }

    // Check if user owns this borrow
    if (borrowLog.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to return this book'
      });
    }

    if (borrowLog.status === 'returned') {
      return res.status(400).json({
        success: false,
        message: 'Book has already been returned'
      });
    }

    // Update borrow log
    borrowLog.returnDate = new Date();
    borrowLog.status = 'returned';
    borrowLog.daysLate = borrowLog.calculateDaysLate();
    await borrowLog.save();

    // Update book available copies
    const book = await Book.findById(borrowLog.book._id);
    book.availableCopies += 1;
    await book.save();

    // Update user's borrowed books
    const user = await User.findById(borrowLog.user._id);
    const borrowedBookIndex = user.borrowedBooks.findIndex(
      b => b.book.toString() === borrowLog.book._id.toString() && b.status !== 'returned'
    );
    if (borrowedBookIndex !== -1) {
      user.borrowedBooks[borrowedBookIndex].returnDate = new Date();
      user.borrowedBooks[borrowedBookIndex].status = 'returned';
      await user.save();
    }

    // Create notification
    const notification = await Notification.create({
      user: borrowLog.user._id,
      type: 'return',
      title: 'Book Returned Successfully',
      message: `You have successfully returned "${book.title}"`,
      relatedBook: book._id,
      relatedBorrow: borrowLog._id
    });

    // Send email confirmation
    const emailContent = emailTemplates.returnConfirmation(
      borrowLog.user.name,
      book.title
    );
    await sendEmail({
      to: borrowLog.user.email,
      ...emailContent
    });

    // Emit socket events
    const io = req.app.get('io');
    if (io) {
      // Emit general notification
      io.to(borrowLog.user._id.toString()).emit('notification', {
        _id: notification._id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        isRead: false,
        createdAt: notification.createdAt
      });

      // Emit specific return success event
      io.to(borrowLog.user._id.toString()).emit('returnSuccess', {
        book: book.title
      });
    }

    res.status(200).json({
      success: true,
      message: 'Book returned successfully',
      borrow: borrowLog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error returning book',
      error: error.message
    });
  }
};

// @desc    Get user's borrow history
// @route   GET /api/borrows/my-borrows
// @access  Private
exports.getMyBorrows = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: req.user.id };
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const borrows = await BorrowLog.find(query)
      .populate('book', 'title author coverImage section')
      .sort({ borrowDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BorrowLog.countDocuments(query);

    res.status(200).json({
      success: true,
      count: borrows.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      borrows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching borrow history',
      error: error.message
    });
  }
};

// @desc    Get all borrows (Admin)
// @route   GET /api/borrows
// @access  Private/Admin
exports.getAllBorrows = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, userId, bookId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (userId) query.user = userId;
    if (bookId) query.book = bookId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const borrows = await BorrowLog.find(query)
      .populate('user', 'name email')
      .populate('book', 'title author coverImage')
      .sort({ borrowDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BorrowLog.countDocuments(query);

    res.status(200).json({
      success: true,
      count: borrows.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      borrows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching borrows',
      error: error.message
    });
  }
};

// @desc    Get overdue borrows
// @route   GET /api/borrows/overdue
// @access  Private/Admin
exports.getOverdueBorrows = async (req, res) => {
  try {
    const overdueBorrows = await BorrowLog.find({
      status: { $in: ['active', 'late'] },
      dueDate: { $lt: new Date() }
    })
      .populate('user', 'name email')
      .populate('book', 'title author')
      .sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      count: overdueBorrows.length,
      borrows: overdueBorrows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching overdue borrows',
      error: error.message
    });
  }
};

