import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiDownload, FiFileText, FiUsers, FiBook, FiAlertCircle, FiCalendar } from 'react-icons/fi';
import api from '../../config/api';

const Reports = () => {
  const [reportType, setReportType] = useState('borrows');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const reportTypes = [
    { value: 'borrows', label: 'Borrowing History', icon: FiBook, color: 'blue' },
    { value: 'overdue', label: 'Overdue Books', icon: FiAlertCircle, color: 'red' },
    { value: 'users', label: 'Users Report', icon: FiUsers, color: 'green' },
    { value: 'books', label: 'Books Inventory', icon: FiFileText, color: 'purple' }
  ];

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: reportType });
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await api.get(`/admin/reports?${params.toString()}`);
      setReportData(response.data);
      toast.success('Report generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      const response = await api.get(`/admin/export/${type}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-export-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('Report exported successfully!');
    } catch (error) {
      toast.error('Failed to export report');
      console.error(error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderReportTable = () => {
    if (!reportData || !reportData.data || reportData.data.length === 0) {
      return (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No data available for this report
        </div>
      );
    }

    switch (reportType) {
      case 'borrows':
        return (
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
              {reportData.data.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{item.user?.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{item.book?.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.borrowDate)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.dueDate)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      item.status === 'returned' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      item.status === 'late' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      case 'overdue':
        return (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Book</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Days Late</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {reportData.data.map((item) => {
                const daysLate = Math.ceil((new Date() - new Date(item.dueDate)) / (1000 * 60 * 60 * 24));
                return (
                  <tr key={item._id}>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{item.user?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.user?.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{item.book?.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.dueDate)}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-red-600 dark:text-red-400">{daysLate} days</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );

      case 'users':
        return (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Joined</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {reportData.data.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{item.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.phone || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      item.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      case 'books':
        return (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Author</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Section</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total Copies</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Available</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total Borrows</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {reportData.data.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{item.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.author}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.section?.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.totalCopies}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.availableCopies}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{item.totalBorrows}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Reports & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate and export comprehensive system reports
          </p>
        </div>
      </div>

      {/* Report Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {reportTypes.map((type) => {
          const Icon = type.icon;
          return (
            <button
              key={type.value}
              onClick={() => setReportType(type.value)}
              className={`card text-left transition-all ${
                reportType === type.value
                  ? `ring-2 ring-${type.color}-500 bg-${type.color}-50 dark:bg-${type.color}-900/20`
                  : 'hover:shadow-lg'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-${type.color}-100 dark:bg-${type.color}-900/50`}>
                  <Icon className={`w-6 h-6 text-${type.color}-600 dark:text-${type.color}-400`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">{type.label}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">View & Export</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Report Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field w-full"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={handleGenerateReport}
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
            <button
              onClick={() => handleExport(reportType)}
              className="btn-secondary"
              title="Export to CSV"
            >
              <FiDownload className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Report Results */}
      {reportData && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                {reportTypes.find(t => t.value === reportType)?.label}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Records: {reportData.count}
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            {renderReportTable()}
          </div>
        </div>
      )}

      {/* Quick Export Buttons */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Quick Export</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => handleExport('books')}
            className="flex items-center justify-center gap-2 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <FiBook className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span className="font-medium text-gray-800 dark:text-white">Export Books</span>
          </button>
          <button
            onClick={() => handleExport('users')}
            className="flex items-center justify-center gap-2 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <FiUsers className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="font-medium text-gray-800 dark:text-white">Export Users</span>
          </button>
          <button
            onClick={() => handleExport('borrows')}
            className="flex items-center justify-center gap-2 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <FiFileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="font-medium text-gray-800 dark:text-white">Export Borrows</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
