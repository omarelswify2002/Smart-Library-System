const BorrowLog = require('../models/BorrowLog.model');
const User = require('../models/User.model');
const Book = require('../models/Book.model');
const Notification = require('../models/Notification.model');
const { sendEmail, emailTemplates } = require('../utils/email.util');

// Check for overdue books and send notifications
exports.checkOverdueBooks = async (io) => {
  try {
    console.log('🔍 Checking for overdue books...');

    const now = new Date();
    const reminderDays = parseInt(process.env.REMINDER_DAYS_BEFORE) || 2;
    const reminderDate = new Date();
    reminderDate.setDate(reminderDate.getDate() + reminderDays);

    // Find books that are due soon (for reminders)
    const dueSoonBorrows = await BorrowLog.find({
      status: 'active',
      dueDate: {
        $gte: now,
        $lte: reminderDate
      },
      reminderSent: false
    })
      .populate('user', 'name email')
      .populate('book', 'title');

    console.log(`📧 Found ${dueSoonBorrows.length} books due soon`);

    // Send reminders for books due soon
    for (const borrow of dueSoonBorrows) {
      const daysLeft = Math.ceil((borrow.dueDate - now) / (1000 * 60 * 60 * 24));

      // Create notification
      await Notification.create({
        user: borrow.user._id,
        type: 'reminder',
        title: 'Book Due Soon',
        message: `"${borrow.book.title}" is due in ${daysLeft} day(s)`,
        relatedBook: borrow.book._id,
        relatedBorrow: borrow._id
      });

      // Send email
      const emailContent = emailTemplates.dueReminder(
        borrow.user.name,
        borrow.book.title,
        borrow.dueDate,
        daysLeft
      );
      await sendEmail({
        to: borrow.user.email,
        ...emailContent
      });

      // Emit socket event
      if (io) {
        io.to(borrow.user._id.toString()).emit('dueReminder', {
          book: borrow.book.title,
          daysLeft
        });
      }

      // Mark reminder as sent
      borrow.reminderSent = true;
      await borrow.save();

      console.log(`✅ Reminder sent to ${borrow.user.email} for "${borrow.book.title}"`);
    }

    // Find overdue books
    const overdueBorrows = await BorrowLog.find({
      status: { $in: ['active', 'late'] },
      dueDate: { $lt: now }
    })
      .populate('user', 'name email')
      .populate('book', 'title');

    console.log(`⚠️ Found ${overdueBorrows.length} overdue books`);

    // Process overdue books
    for (const borrow of overdueBorrows) {
      const daysLate = borrow.calculateDaysLate();

      // Update status to late
      if (borrow.status !== 'late') {
        borrow.status = 'late';
        borrow.daysLate = daysLate;
        await borrow.save();

        // Update user's borrowed books status
        const user = await User.findById(borrow.user._id);
        const borrowedBookIndex = user.borrowedBooks.findIndex(
          b => b.book.toString() === borrow.book._id.toString() && b.status === 'active'
        );
        if (borrowedBookIndex !== -1) {
          user.borrowedBooks[borrowedBookIndex].status = 'late';
          await user.save();
        }
      }

      // Send overdue notice if not sent yet
      if (!borrow.lateNoticeSent) {
        // Create notification
        await Notification.create({
          user: borrow.user._id,
          type: 'late',
          title: 'Overdue Book',
          message: `"${borrow.book.title}" is ${daysLate} day(s) overdue`,
          relatedBook: borrow.book._id,
          relatedBorrow: borrow._id
        });

        // Send email
        const emailContent = emailTemplates.overdueNotice(
          borrow.user.name,
          borrow.book.title,
          daysLate
        );
        await sendEmail({
          to: borrow.user.email,
          ...emailContent
        });

        // Emit socket event
        if (io) {
          io.to(borrow.user._id.toString()).emit('overdueNotice', {
            book: borrow.book.title,
            daysLate
          });
        }

        // Mark late notice as sent
        borrow.lateNoticeSent = true;
        await borrow.save();

        console.log(`⚠️ Overdue notice sent to ${borrow.user.email} for "${borrow.book.title}"`);
      }
    }

    console.log('✅ Overdue check completed');
  } catch (error) {
    console.error('❌ Error in overdue checker:', error);
  }
};

