const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Section name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Section name cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  icon: {
    type: String,
    default: null
  },
  color: {
    type: String,
    default: '#3B82F6' // Default blue color
  },
  isActive: {
    type: Boolean,
    default: true
  },
  booksCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Note: Index on 'name' is already created by unique: true in schema definition

const Section = mongoose.model('Section', sectionSchema);

module.exports = Section;

