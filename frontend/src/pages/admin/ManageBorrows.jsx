import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllBorrows, returnBook } from '../../store/slices/borrowSlice';
import { toast } from 'react-toastify';
import { FiBook, FiUser, FiCalendar, FiCheck, FiAlertCircle, FiSearch, FiFilter } from 'react-icons/fi';
import Loading from '../../components/common/Loading';

const ManageBorrows = () => {
  const dispatch = useDispatch();
  const { borrows, loading } = useSelector((state) => state.borrows);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [filteredBorrows, setFilteredBorrows] = useState([]);

  useEffect(() => {
    dispatch(fetchAllBorrows());
  }, [dispatch]);

  useEffect(() => {
    let filtered = borrows;

    // Filter by status
    if (statusFilter) {
      filtered = filtered.filter(borrow => borrow.status === statusFilter);
    }

    // Filter by search query (user name, book title)
    if (searchQuery) {
      filtered = filtered.filter(borrow =>
        borrow.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrow.user?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrow.book?.title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredBorrows(filtered);
  }, [borrows, searchQuery, statusFilter]);

  const handleReturn = async (borrowId) => {
    if (window.confirm('Mark this book as returned?')) {
      const result = await dispatch(returnBook(borrowId));
      if (returnBook.fulfilled.match(result)) {
        toast.success('Book returned successfully!');
        dispatch(fetchAllBorrows());
      } else {
        toast.error(result.payload || 'Failed to return book');
      }
    }
  };

  const getStatusBadge = (borrow) => {
    const now = new Date();
    const dueDate = new Date(borrow.dueDate);

    if (borrow.status === 'returned') {
      return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Returned</span>;
    } else if (borrow.status === 'late' || (borrow.status === 'active' && dueDate < now)) {
      return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">Late</span>;
    } else {
      return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Active</span>;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateDaysLate = (dueDate, returnDate, status) => {
    if (status === 'returned' && returnDate) {
      const due = new Date(dueDate);
      const returned = new Date(returnDate);
      const diffTime = returned - due;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    } else if (status === 'active' || status === 'late') {
      const now = new Date();
      const due = new Date(dueDate);
      const diffTime = now - due;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    }
    return 0;
  };

  if (loading && borrows.length === 0) return <Loading />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Manage Borrows</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and manage all book borrowing activities
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Borrows</p>
              <p className="text-3xl font-bold mt-1">{borrows.length}</p>
            </div>
            <FiBook className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Active</p>
              <p className="text-3xl font-bold mt-1">
                {borrows.filter(b => b.status === 'active').length}
              </p>
            </div>
            <FiCheck className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Overdue</p>
              <p className="text-3xl font-bold mt-1">
                {borrows.filter(b => {
                  const dueDate = new Date(b.dueDate);
                  return (b.status === 'active' || b.status === 'late') && dueDate < new Date();
                }).length}
              </p>
            </div>
            <FiAlertCircle className="w-12 h-12 text-red-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Returned</p>
              <p className="text-3xl font-bold mt-1">
                {borrows.filter(b => b.status === 'returned').length}
              </p>
            </div>
            <FiCalendar className="w-12 h-12 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by user name, email, or book title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10 w-full"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="md:w-48">
            <div className="relative">
              <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field pl-10 w-full"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="late">Late</option>
                <option value="returned">Returned</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Borrows Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Borrow Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Return Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Days Late
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredBorrows.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No borrows found
                  </td>
                </tr>
              ) : (
                filteredBorrows.map((borrow) => (
                  <tr key={borrow._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                          {borrow.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {borrow.user?.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {borrow.user?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {borrow.book?.coverImage && (
                          <img
                            src={borrow.book.coverImage}
                            alt={borrow.book.title}
                            className="w-10 h-14 object-cover rounded mr-3"
                          />
                        )}
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {borrow.book?.title}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(borrow.borrowDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(borrow.dueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {borrow.returnDate ? formatDate(borrow.returnDate) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(borrow)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {calculateDaysLate(borrow.dueDate, borrow.returnDate, borrow.status) > 0 ? (
                        <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                          {calculateDaysLate(borrow.dueDate, borrow.returnDate, borrow.status)} days
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {borrow.status !== 'returned' && (
                        <button
                          onClick={() => handleReturn(borrow._id)}
                          className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 font-medium"
                        >
                          Mark Returned
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageBorrows;
