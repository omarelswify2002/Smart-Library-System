const Book = require('../models/Book.model');
const Section = require('../models/Section.model');
const { uploadImage, deleteImage } = require('../utils/cloudinary.util');
const { generateQRCode, generateBookQRData } = require('../utils/qrcode.util');

// @desc    Get all books with filters and pagination
// @route   GET /api/books
// @access  Public
exports.getAllBooks = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      section, 
      search, 
      sortBy = 'createdAt',
      order = 'desc',
      minRating,
      author
    } = req.query;

    // Build query
    const query = { isActive: true };

    if (section) {
      query.section = section;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (author) {
      query.author = { $regex: author, $options: 'i' };
    }

    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'desc' ? -1 : 1;

    // Execute query
    const books = await Book.find(query)
      .populate('section', 'name color')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Book.countDocuments(query);

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      books
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching books',
      error: error.message
    });
  }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('section', 'name description color')
      .populate('reviews.user', 'name avatar');

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    res.status(200).json({
      success: true,
      book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching book',
      error: error.message
    });
  }
};

// @desc    Create new book
// @route   POST /api/books
// @access  Private/Admin
exports.createBook = async (req, res) => {
  try {
    console.log('📚 Creating book with data:', req.body);
    console.log('📷 File received:', req.file ? 'Yes' : 'No');

    const bookData = req.body;

    // Handle image upload if provided
    if (req.file) {
      console.log('📤 Uploading image to Cloudinary...');
      try {
        const uploadResult = await uploadImage(req.file.buffer, 'library/books');
        bookData.coverImage = uploadResult.url;
        bookData.coverImagePublicId = uploadResult.publicId;
        console.log('✅ Image uploaded successfully');
      } catch (uploadError) {
        console.error('❌ Cloudinary upload failed:', uploadError.message);
        console.error('💡 Tip: Check your Cloudinary credentials in .env file');
        console.error('💡 Cloud name cannot contain underscores!');
        // Continue without image instead of failing completely
        console.log('⚠️  Continuing without cover image...');
      }
    }

    console.log('💾 Creating book in database...');
    // Create book
    const book = await Book.create(bookData);
    console.log('✅ Book created:', book._id);

    // Generate QR code
    console.log('🔲 Generating QR code...');
    const qrData = generateBookQRData(book._id, book.title);
    const qrCode = await generateQRCode(qrData);
    book.qrCode = qrCode;
    await book.save();
    console.log('✅ QR code generated');

    // Update section books count
    console.log('📊 Updating section count...');
    await Section.findByIdAndUpdate(book.section, {
      $inc: { booksCount: 1 }
    });

    const populatedBook = await Book.findById(book._id).populate('section', 'name color');

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      book: populatedBook
    });
  } catch (error) {
    console.error('❌ Error creating book:', error);
    console.error('Error details:', error.message);
    console.error('Stack trace:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error creating book',
      error: error.message
    });
  }
};

// @desc    Update book
// @route   PUT /api/books/:id
// @access  Private/Admin
exports.updateBook = async (req, res) => {
  try {
    let book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const updateData = req.body;

    // Handle image upload if provided
    if (req.file) {
      // Delete old image if exists
      if (book.coverImagePublicId) {
        await deleteImage(book.coverImagePublicId);
      }

      const uploadResult = await uploadImage(req.file.buffer, 'library/books');
      updateData.coverImage = uploadResult.url;
      updateData.coverImagePublicId = uploadResult.publicId;
    }

    // Update section count if section changed
    if (updateData.section && updateData.section !== book.section.toString()) {
      await Section.findByIdAndUpdate(book.section, { $inc: { booksCount: -1 } });
      await Section.findByIdAndUpdate(updateData.section, { $inc: { booksCount: 1 } });
    }

    book = await Book.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('section', 'name color');

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating book',
      error: error.message
    });
  }
};

// @desc    Delete book
// @route   DELETE /api/books/:id
// @access  Private/Admin
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Delete image from cloudinary if exists
    if (book.coverImagePublicId) {
      await deleteImage(book.coverImagePublicId);
    }

    // Update section count
    await Section.findByIdAndUpdate(book.section, {
      $inc: { booksCount: -1 }
    });

    await book.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting book',
      error: error.message
    });
  }
};

// @desc    Add review to book
// @route   POST /api/books/:id/reviews
// @access  Private
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if user already reviewed
    const existingReview = book.reviews.find(
      r => r.user.toString() === req.user.id
    );

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this book'
      });
    }

    // Add review
    book.reviews.push({
      user: req.user.id,
      rating,
      comment
    });

    // Calculate new average rating
    book.calculateAverageRating();
    await book.save();

    const updatedBook = await Book.findById(book._id)
      .populate('reviews.user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      book: updatedBook
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: error.message
    });
  }
};

// @desc    Get book recommendations
// @route   GET /api/books/:id/recommendations
// @access  Public
exports.getRecommendations = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Find similar books (same section, exclude current book)
    const recommendations = await Book.find({
      section: book.section,
      _id: { $ne: book._id },
      isActive: true
    })
      .populate('section', 'name color')
      .sort({ averageRating: -1, totalBorrows: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      count: recommendations.length,
      recommendations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching recommendations',
      error: error.message
    });
  }
};

