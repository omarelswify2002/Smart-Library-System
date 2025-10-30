const mongoose = require('mongoose');

const borrowLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  borrowDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  returnDate: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'returned', 'late', 'lost'],
    default: 'active'
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  lateNoticeSent: {
    type: Boolean,
    default: false
  },
  daysLate: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Indexes for better query performance
borrowLogSchema.index({ user: 1, status: 1 });
borrowLogSchema.index({ book: 1, status: 1 });
borrowLogSchema.index({ dueDate: 1, status: 1 });
borrowLogSchema.index({ status: 1 });

// Calculate days late
borrowLogSchema.methods.calculateDaysLate = function() {
  if (this.status === 'returned' && this.returnDate) {
    const diffTime = this.returnDate - this.dueDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  } else if (this.status === 'active' || this.status === 'late') {
    const now = new Date();
    const diffTime = now - this.dueDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }
  return 0;
};

// Check if borrow is overdue
borrowLogSchema.methods.isOverdue = function() {
  if (this.status === 'returned') return false;
  return new Date() > this.dueDate;
};

const BorrowLog = mongoose.model('BorrowLog', borrowLogSchema);

module.exports = BorrowLog;

