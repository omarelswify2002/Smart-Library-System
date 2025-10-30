import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSections } from '../store/slices/sectionSlice';
import Loading from '../components/common/Loading';
import { FiGrid } from 'react-icons/fi';

const Sections = () => {
  const dispatch = useDispatch();
  const { sections, loading } = useSelector((state) => state.sections);

  useEffect(() => {
    dispatch(fetchSections());
  }, [dispatch]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Browse by Category
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Explore our collection organized by categories
          </p>
        </div>

        {sections.length === 0 ? (
          <div className="text-center py-12">
            <FiGrid className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
              No sections available
            </h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {sections.map((section) => (
              <Link
                key={section._id}
                to={`/books?section=${section._id}`}
                className="card hover:scale-105 transition-transform group"
              >
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl">
                    {section.icon || '📚'}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {section.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                    {section.description || 'Explore books in this category'}
                  </p>
                  <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                    {section.booksCount || 0} books
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sections;

