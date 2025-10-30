import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiBook, FiUsers, FiGrid, FiArrowRight } from 'react-icons/fi';
import { fetchBooks } from '../store/slices/bookSlice';
import { fetchSections } from '../store/slices/sectionSlice';
import api from '../config/api';
import Loading from '../components/common/Loading';

const Home = () => {
  const dispatch = useDispatch();
  const { books, loading } = useSelector((state) => state.books);
  const { sections } = useSelector((state) => state.sections);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [publicStats, setPublicStats] = useState(null);

  useEffect(() => {
    dispatch(fetchBooks({ limit: 6, sort: '-createdAt' }));
    dispatch(fetchSections());

    // Fetch public statistics
    const fetchPublicStats = async () => {
      try {
        const response = await api.get('/stats/public');
        setPublicStats(response.data.stats);
      } catch (error) {
        console.error('Failed to fetch public stats:', error);
      }
    };
    fetchPublicStats();
  }, [dispatch]);

  const stats = [
    {
      icon: FiBook,
      label: 'Books Available',
      value: publicStats ? publicStats.availableBooks.toLocaleString() : '...',
      color: 'blue'
    },
    {
      icon: FiUsers,
      label: 'Active Members',
      value: publicStats ? publicStats.activeMembers.toLocaleString() : '...',
      color: 'green'
    },
    {
      icon: FiGrid,
      label: 'Categories',
      value: publicStats ? publicStats.totalSections : (sections.length || '...'),
      color: 'purple'
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Welcome to Smart Library
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Discover, borrow, and enjoy thousands of books at your fingertips
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/books" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                Browse Books
              </Link>
              {!isAuthenticated && (
                <Link to="/register" className="bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-800 transition-colors border-2 border-white">
                  Get Started
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-lg bg-gray-50 dark:bg-gray-700 hover:shadow-lg transition-shadow"
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-${stat.color}-100 dark:bg-${stat.color}-900 mb-4`}>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
                <h3 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
                  {stat.value}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
              Featured Books
            </h2>
            <Link
              to="/books"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              View All <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.slice(0, 6).map((book) => (
                <Link
                  key={book._id}
                  to={`/books/${book._id}`}
                  className="card hover:scale-105 transition-transform"
                >
                  <div className="aspect-[3/4] mb-4 overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700">
                    {book.coverImage ? (
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiBook className="w-16 h-16 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-lg mb-1 text-gray-800 dark:text-white line-clamp-1">
                    {book.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                    {book.author}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-blue-600 dark:text-blue-400">
                      {book.section?.name || 'General'}
                    </span>
                    <span className="text-sm text-gray-500">
                      ⭐ {book.averageRating?.toFixed(1) || 'N/A'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sections Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
              Browse by Category
            </h2>
            <Link
              to="/sections"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              View All <FiArrowRight />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {sections.slice(0, 6).map((section) => (
              <Link
                key={section._id}
                to={`/books?section=${section._id}`}
                className="p-6 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-center"
              >
                <div className="text-4xl mb-2">{section.icon || '📚'}</div>
                <h3 className="font-medium text-gray-800 dark:text-white">
                  {section.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {section.booksCount || 0} books
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="py-16 bg-blue-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Reading?
            </h2>
            <p className="text-xl mb-8 text-blue-100">
              Join our community and get access to thousands of books
            </p>
            <Link
              to="/register"
              className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Create Free Account
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;

