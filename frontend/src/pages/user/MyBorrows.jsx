import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import alert from '../../utils/alert.util';
import { fetchMyBorrows, returnBook } from '../../store/slices/borrowSlice';
import Loading from '../../components/common/Loading';
import { FiBook, FiCalendar, FiCheckCircle, FiAlertCircle, FiClock } from 'react-icons/fi';

const MyBorrows = () => {
  const dispatch = useDispatch();
  const { myBorrows, loading } = useSelector((state) => state.borrows);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    dispatch(fetchMyBorrows());
  }, [dispatch]);

  const handleReturn = async (borrowId) => {
    const confirmed = await alert.confirm({
      title: 'Return Book?',
      text: 'Are you sure you want to return this book?',
      confirmButtonText: 'Yes, return it!',
      icon: 'question'
    });

    if (confirmed) {
      const result = await dispatch(returnBook(borrowId));
      if (returnBook.fulfilled.match(result)) {
        alert.success('Book returned successfully!');
        dispatch(fetchMyBorrows());
      }
    }
  };

  const getStatusBadge = (status, dueDate) => {
    const isOverdue = new Date(dueDate) < new Date() && status === 'active';

    if (status === 'returned') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
          <FiCheckCircle className="w-4 h-4" />
          Returned
        </span>
      );
    }

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
          <FiAlertCircle className="w-4 h-4" />
          Overdue
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
        <FiClock className="w-4 h-4" />
        Active
      </span>
    );
  };

  const getDaysRemaining = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return `${Math.abs(days)} days overdue`;
    if (days === 0) return 'Due today';
    if (days === 1) return '1 day remaining';
    return `${days} days remaining`;
  };

  const activeBorrows = myBorrows.filter(b => b.status === 'active' || b.status === 'late');
  const returnedBorrows = myBorrows.filter(b => b.status === 'returned');

  const currentBorrows = activeTab === 'active' ? activeBorrows : returnedBorrows;

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">
          My Borrowed Books
        </h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-4 px-2 font-medium transition-colors relative ${
              activeTab === 'active'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            Active Borrows ({activeBorrows.length})
            {activeTab === 'active' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('returned')}
            className={`pb-4 px-2 font-medium transition-colors relative ${
              activeTab === 'returned'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            Returned ({returnedBorrows.length})
            {activeTab === 'returned' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
        </div>

        {/* Borrows List */}
        {currentBorrows.length === 0 ? (
          <div className="text-center py-12">
            <FiBook className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
              No {activeTab} borrows
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {activeTab === 'active'
                ? "You don't have any active borrowed books"
                : "You haven't returned any books yet"}
            </p>
            <Link to="/books" className="btn-primary">
              Browse Books
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {currentBorrows.map((borrow) => (
              <div key={borrow._id} className="card">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Book Cover */}
                  <div className="flex-shrink-0">
                    <img
                      src={borrow.book?.coverImage || '/placeholder-book.png'}
                      alt={borrow.book?.title}
                      className="w-32 h-48 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = '/placeholder-book.png';
                      }}
                    />
                  </div>

                  {/* Book Info */}
                  <div className="flex-grow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <Link
                          to={`/books/${borrow.book?._id}`}
                          className="text-xl font-semibold text-gray-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          {borrow.book?.title}
                        </Link>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                          by {borrow.book?.author}
                        </p>
                      </div>
                      {getStatusBadge(borrow.status, borrow.dueDate)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <FiCalendar className="inline w-4 h-4 mr-1" />
                          Borrowed Date
                        </p>
                        <p className="font-medium text-gray-800 dark:text-white">
                          {new Date(borrow.borrowDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <FiCalendar className="inline w-4 h-4 mr-1" />
                          Due Date
                        </p>
                        <p className="font-medium text-gray-800 dark:text-white">
                          {new Date(borrow.dueDate).toLocaleDateString()}
                        </p>
                        {borrow.status === 'active' && (
                          <p className={`text-sm mt-1 ${
                            new Date(borrow.dueDate) < new Date()
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}>
                            {getDaysRemaining(borrow.dueDate)}
                          </p>
                        )}
                      </div>
                      {borrow.returnDate && (
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                            <FiCheckCircle className="inline w-4 h-4 mr-1" />
                            Returned Date
                          </p>
                          <p className="font-medium text-gray-800 dark:text-white">
                            {new Date(borrow.returnDate).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {borrow.status === 'active' && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleReturn(borrow._id)}
                          className="btn-primary"
                        >
                          Return Book
                        </button>
                        <Link
                          to={`/books/${borrow.book?._id}`}
                          className="btn-secondary"
                        >
                          View Details
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBorrows;

