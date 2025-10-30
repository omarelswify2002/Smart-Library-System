import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import alert from '../utils/alert.util';
import { fetchBookById, addReview, fetchRecommendations } from '../store/slices/bookSlice';
import { borrowBook } from '../store/slices/borrowSlice';
import Loading from '../components/common/Loading';
import { FiBook, FiUser, FiCalendar, FiHash, FiStar, FiArrowLeft, FiBookOpen } from 'react-icons/fi';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentBook, loading, recommendations } = useSelector((state) => state.books);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { loading: borrowLoading } = useSelector((state) => state.borrows);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [borrowDays, setBorrowDays] = useState(14); // Default 14 days

  useEffect(() => {
    dispatch(fetchBookById(id));
    dispatch(fetchRecommendations(id));
  }, [dispatch, id]);

  const handleBorrow = async () => {
    if (!isAuthenticated) {
      alert.error('Please login to borrow books');
      navigate('/login');
      return;
    }

    const result = await dispatch(borrowBook({ bookId: id, borrowDays }));
    
    if (borrowBook.fulfilled.match(result)) {
      alert.success('Book borrowed successfully! Check your email for details.');
      // Refresh the page immediately after successful borrow
      window.location.reload();
    } else {
      // Show error notification if book is already borrowed or other error
      const errorMessage = result.payload || 'This book is already borrowed or unavailable.';
      alert.error(errorMessage);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert.error('Please login to add a review');
      navigate('/login');
      return;
    }

    // Create review object with rating and comment
    const review = { rating, comment };

    const result = await dispatch(addReview({ bookId: id, review }));
    if (addReview.fulfilled.match(result)) {
      alert.success('Review added successfully!');
      setShowReviewForm(false);
      setRating(5);
      setComment('');
      dispatch(fetchBookById(id));
    } else {
      alert.error(result.payload || 'Failed to add review');
    }
  };

  if (loading) return <Loading fullScreen />;
  if (!currentBook) return (
    <div className="container mx-auto px-4 py-8 text-center">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Book not found</h2>
    </div>
  );

  const userHasReviewed = currentBook.reviews?.some(review => review.user?._id === user?._id);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-6"
        >
          <FiArrowLeft />
          Back
        </button>

        {/* Book Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Book Cover */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <div className="aspect-[3/4] mb-4 overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700">
                {currentBook.coverImage ? (
                  <img
                    src={currentBook.coverImage}
                    alt={currentBook.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiBook className="w-24 h-24 text-gray-400" />
                  </div>
                )}
              </div>

              {/* QR Code */}
              {currentBook.qrCode && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Quick Access QR Code
                  </h3>
                  <img
                    src={currentBook.qrCode}
                    alt="QR Code"
                    className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
                  />
                </div>
              )}

              {/* Borrow Duration Selector */}
              {currentBook.availableCopies > 0 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Borrow Duration
                  </label>
                  <select
                    value={borrowDays}
                    onChange={(e) => setBorrowDays(parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={7}>7 days (1 week)</option>
                    <option value={14}>14 days (2 weeks)</option>
                    <option value={21}>21 days (3 weeks)</option>
                    <option value={30}>30 days (1 month)</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Due date: {new Date(Date.now() + borrowDays * 24 * 60 * 60 * 1000).toLocaleDateString()}
                  </p>
                </div>
              )}

              {/* Borrow Button */}
              {currentBook.availableCopies > 0 ? (
                <button
                  onClick={handleBorrow}
                  disabled={borrowLoading}
                  className="w-full btn-primary"
                >
                  {borrowLoading ? 'Processing...' : 'Borrow This Book'}
                </button>
              ) : (
                <button disabled className="w-full btn-secondary opacity-50 cursor-not-allowed">
                  Currently Unavailable
                </button>
              )}

              <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                {currentBook.availableCopies} of {currentBook.totalCopies} copies available
              </div>
            </div>
          </div>

          {/* Book Info */}
          <div className="lg:col-span-2">
            <div className="card">
              <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
                {currentBook.title}
              </h1>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, index) => (
                    <FiStar
                      key={index}
                      className={`w-5 h-5 ${
                        index < Math.round(currentBook.averageRating || 0)
                          ? 'text-yellow-500 fill-current'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600 dark:text-gray-400">
                  {currentBook.averageRating?.toFixed(1) || 'No ratings'} ({currentBook.reviews?.length || 0} reviews)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <FiUser className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Author</p>
                    <p className="font-medium text-gray-800 dark:text-white">{currentBook.author}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FiHash className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">ISBN</p>
                    <p className="font-medium text-gray-800 dark:text-white">{currentBook.ISBN}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FiCalendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Published Year</p>
                    <p className="font-medium text-gray-800 dark:text-white">{currentBook.publishYear}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FiBookOpen className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Category</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {currentBook.section?.name || 'General'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">
                  Description
                </h2>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {currentBook.description || 'No description available.'}
                </p>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="card mt-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                  Reviews ({currentBook.reviews?.length || 0})
                </h2>
                {isAuthenticated && !userHasReviewed && (
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="btn-primary"
                  >
                    Write a Review
                  </button>
                )}
              </div>

              {/* Review Form */}
              {showReviewForm && (
                <form onSubmit={handleSubmitReview} className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="focus:outline-none"
                        >
                          <FiStar
                            className={`w-8 h-8 ${
                              star <= rating
                                ? 'text-yellow-500 fill-current'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Your Review
                    </label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                      rows={4}
                      className="input-field"
                      placeholder="Share your thoughts about this book..."
                    />
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary">
                      Submit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              <div className="space-y-4">
                {currentBook.reviews && currentBook.reviews.length > 0 ? (
                  currentBook.reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-800 dark:text-white">
                            {review.user?.name || 'Anonymous'}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, index) => (
                                <FiStar
                                  key={index}
                                  className={`w-4 h-4 ${
                                    index < review.rating
                                      ? 'text-yellow-500 fill-current'
                                      : 'text-gray-300 dark:text-gray-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    No reviews yet. Be the first to review this book!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {recommendations.map((book) => (
                <Link
                  key={book._id}
                  to={`/books/${book._id}`}
                  className="card hover:scale-105 transition-transform"
                >
                  <div className="aspect-[3/4] mb-3 overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiBook className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-medium text-sm text-gray-800 dark:text-white line-clamp-2 mb-1">
                    {book.title}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">
                    {book.author}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookDetails;

