import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Loading from '../../components/common/Loading';
import {
  FiBook,
  FiUsers,
  FiBookOpen,
  FiAlertCircle,
  FiTrendingUp,
  FiGrid,
  FiStar,
  FiCalendar
} from 'react-icons/fi';
import api from '../../config/api';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await api.get('/admin/dashboard');
        setDashboardData(response.data.stats);
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error('Dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) return <Loading />;

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">No dashboard data available</p>
      </div>
    );
  }

  const { overview, mostBorrowedBooks, topRatedBooks, recentBorrows, borrowsByMonth, sectionStats } = dashboardData;

  const StatCard = ({ icon: Icon, title, value, color, link, subtitle }) => {
    const IconComponent = Icon;
    return (
      <Link to={link} className="card hover:shadow-lg transition-all transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`p-4 rounded-full ${color}`}>
            <IconComponent className="w-8 h-8 text-white" />
          </div>
        </div>
      </Link>
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getMonthName = (month) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back, {user?.name}! Here's your library overview.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/reports" className="btn-primary">
            View Reports
          </Link>
        </div>
      </div>

      {/* Main Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={FiBook}
          title="Total Books"
          value={overview.totalBooks}
          subtitle={`${overview.availableBooks} available`}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          link="/admin/manage-books"
        />
        <StatCard
          icon={FiUsers}
          title="Total Users"
          value={overview.totalUsers}
          subtitle="Active users"
          color="bg-gradient-to-br from-green-500 to-green-600"
          link="/admin/manage-users"
        />
        <StatCard
          icon={FiGrid}
          title="Sections"
          value={overview.totalSections}
          subtitle="Book categories"
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          link="/admin/manage-sections"
        />
        <StatCard
          icon={FiBookOpen}
          title="Active Borrows"
          value={overview.activeBorrows}
          subtitle={`${overview.overdueBorrows} overdue`}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          link="/admin/manage-borrows"
        />
      </div>

      {/* Secondary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Borrows</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{overview.totalBorrows}</p>
            </div>
            <FiTrendingUp className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Books Borrowed</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{overview.borrowedBooks}</p>
            </div>
            <FiBookOpen className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Overdue Books</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{overview.overdueBorrows}</p>
            </div>
            <FiAlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Borrowing Trends */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <FiCalendar className="w-5 h-5" />
            Borrowing Trends (Last 6 Months)
          </h2>
          {borrowsByMonth && borrowsByMonth.length > 0 ? (
            <div className="space-y-3">
              {borrowsByMonth.map((item, index) => {
                const maxCount = Math.max(...borrowsByMonth.map(b => b.count));
                const percentage = (item.count / maxCount) * 100;
                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {getMonthName(item._id.month)} {item._id.year}
                      </span>
                      <span className="text-sm font-semibold text-gray-800 dark:text-white">
                        {item.count} borrows
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">No borrowing data available</p>
          )}
        </div>

        {/* Section Statistics */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <FiGrid className="w-5 h-5" />
            Books by Section
          </h2>
          {sectionStats && sectionStats.length > 0 ? (
            <div className="space-y-3">
              {sectionStats.slice(0, 6).map((section, index) => {
                const maxCount = Math.max(...sectionStats.map(s => s.booksCount));
                const percentage = (section.booksCount / maxCount) * 100;
                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {section.name}
                      </span>
                      <span className="text-sm font-semibold text-gray-800 dark:text-white">
                        {section.booksCount} books
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: section.color || '#3B82F6'
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">No section data available</p>
          )}
        </div>
      </div>

      {/* Most Borrowed Books */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <FiTrendingUp className="w-5 h-5" />
          Most Borrowed Books
        </h2>
        {mostBorrowedBooks && mostBorrowedBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {mostBorrowedBooks.map((book) => (
              <Link
                key={book._id}
                to={`/books/${book._id}`}
                className="group"
              >
                <div className="relative overflow-hidden rounded-lg">
                  <img
                    src={book.coverImage || '/placeholder-book.png'}
                    alt={book.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      e.target.src = '/placeholder-book.png';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3">
                    <div className="w-full">
                      <h3 className="text-white font-semibold text-sm line-clamp-1">
                        {book.title}
                      </h3>
                      <p className="text-gray-300 text-xs">{book.author}</p>
                      <p className="text-blue-300 text-xs mt-1">
                        {book.totalBorrows} borrows
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">No borrowing data available</p>
        )}
      </div>

      {/* Top Rated Books */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <FiStar className="w-5 h-5" />
          Top Rated Books
        </h2>
        {topRatedBooks && topRatedBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {topRatedBooks.map((book) => (
              <Link
                key={book._id}
                to={`/books/${book._id}`}
                className="group"
              >
                <div className="relative overflow-hidden rounded-lg">
                  <img
                    src={book.coverImage || '/placeholder-book.png'}
                    alt={book.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      e.target.src = '/placeholder-book.png';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3">
                    <div className="w-full">
                      <h3 className="text-white font-semibold text-sm line-clamp-1">
                        {book.title}
                      </h3>
                      <p className="text-gray-300 text-xs">{book.author}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <FiStar className="w-3 h-3 text-yellow-400 fill-current" />
                        <span className="text-yellow-300 text-xs">
                          {book.averageRating.toFixed(1)} ({book.totalReviews} reviews)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">No rated books available</p>
        )}
      </div>

      {/* Recent Borrows */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <FiBookOpen className="w-5 h-5" />
          Recent Borrowing Activity
        </h2>
        {recentBorrows && recentBorrows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Borrow Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {recentBorrows.map((borrow) => (
                  <tr key={borrow._id}>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {borrow.user?.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {borrow.book?.title}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(borrow.borrowDate)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(borrow.dueDate)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        borrow.status === 'returned'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : borrow.status === 'late'
                          ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      }`}>
                        {borrow.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">No recent activity</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

