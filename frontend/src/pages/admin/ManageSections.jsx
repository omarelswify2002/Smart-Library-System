import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import alert from '../../utils/alert.util';
import { fetchSections, createSection, updateSection, deleteSection } from '../../store/slices/sectionSlice';
import Loading from '../../components/common/Loading';
import { FiPlus, FiEdit, FiTrash2, FiX, FiFolder } from 'react-icons/fi';

const ManageSections = () => {
  const dispatch = useDispatch();
  const { sections, loading } = useSelector((state) => state.sections);
  const [showModal, setShowModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '📚'
  });

  const iconOptions = ['📚', '🔬', '💻', '🎨', '📖', '🌍', '🏛️', '🎭', '🎵', '⚽', '🍳', '🏥', '💼', '🔧', '📰'];

  useEffect(() => {
    dispatch(fetchSections());
  }, [dispatch]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setEditingSection(null);
    setFormData({ name: '', description: '', icon: '📚' });
    setShowModal(true);
  };

  const openEditModal = (section) => {
    setEditingSection(section);
    setFormData({
      name: section.name,
      description: section.description || '',
      icon: section.icon || '📚'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      alert.error('Please enter section name');
      return;
    }

    let result;
    if (editingSection) {
      result = await dispatch(updateSection({ id: editingSection._id, sectionData: formData }));
    } else {
      result = await dispatch(createSection(formData));
    }

    if ((editingSection ? updateSection : createSection).fulfilled.match(result)) {
      alert.success(`Section ${editingSection ? 'updated' : 'created'} successfully!`);
      setShowModal(false);
      dispatch(fetchSections());
    } else {
      alert.error(result.payload || `Failed to ${editingSection ? 'update' : 'create'} section`);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await alert.confirm({
      title: 'Delete Section?',
      text: 'Are you sure you want to delete this section? This will affect all books in this section.',
      confirmButtonText: 'Yes, delete it!',
      icon: 'warning'
    });

    if (confirmed) {
      const result = await dispatch(deleteSection(id));
      if (deleteSection.fulfilled.match(result)) {
        alert.success('Section deleted successfully!');
        dispatch(fetchSections());
      } else {
        alert.error(result.payload || 'Failed to delete section');
      }
    }
  };

  if (loading && sections.length === 0) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Manage Sections
          </h1>
          <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
            <FiPlus className="w-5 h-5" />
            Add New Section
          </button>
        </div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <FiFolder className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No sections found</p>
            </div>
          ) : (
            sections.map((section) => (
              <div key={section._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{section.icon || '📚'}</span>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
                        {section.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {section.bookCount || 0} books
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(section)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(section._id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {section.description && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {section.description}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="card max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  {editingSection ? 'Edit Section' : 'Add New Section'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Icon Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Icon
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {iconOptions.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, icon }))}
                        className={`p-3 text-2xl rounded border-2 transition-colors ${
                          formData.icon === icon
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Section Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="input-field min-h-[100px]"
                    rows="3"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editingSection ? 'Update Section' : 'Add Section'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageSections;

