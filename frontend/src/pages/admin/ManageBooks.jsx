import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import alert from '../../utils/alert.util';
import { fetchBooks, createBook, updateBook, deleteBook } from '../../store/slices/bookSlice';
import { fetchSections } from '../../store/slices/sectionSlice';
import Loading from '../../components/common/Loading';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiX, FiBook, FiImage } from 'react-icons/fi';

const ManageBooks = () => {
  const dispatch = useDispatch();
  const { books, loading } = useSelector((state) => state.books);
  const { sections } = useSelector((state) => state.sections);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    publishedYear: '',
    section: '',
    description: '',
    totalCopies: 1,
    availableCopies: 1,
    coverImage: ''
  });
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    dispatch(fetchBooks({ page: 1, limit: 1000 }));
    dispatch(fetchSections());
  }, [dispatch]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert.error('Image size should be less than 5MB');
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setFormData(prev => ({ ...prev, coverImage: base64String }));
      setImagePreview(base64String);
      setUploadingImage(false);
    };
    reader.onerror = () => {
      alert.error('Failed to read file');
      setUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const openAddModal = () => {
    setEditingBook(null);
    setFormData({
      title: '',
      author: '',
      isbn: '',
      publisher: '',
      publishedYear: '',
      section: '',
      description: '',
      totalCopies: 1,
      availableCopies: 1,
      coverImage: ''
    });
    setImagePreview('');
    setShowModal(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      publishedYear: book.publishedYear || '',
      section: book.section?._id || '',
      description: book.description || '',
      totalCopies: book.totalCopies,
      availableCopies: book.availableCopies,
      coverImage: book.coverImage || ''
    });
    setImagePreview(book.coverImage || '');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.author || !formData.section) {
      alert.error('Please fill in all required fields');
      return;
    }

    if (!formData.description) {
      alert.error('Description is required');
      return;
    }

    if (!formData.publishedYear) {
      alert.error('Publish year is required');
      return;
    }

    console.log('📝 Form data before submission:', formData);

    // Create FormData object for multipart/form-data
    const bookFormData = new FormData();
    bookFormData.append('title', formData.title);
    bookFormData.append('author', formData.author);
    bookFormData.append('section', formData.section);
    bookFormData.append('description', formData.description);
    bookFormData.append('totalCopies', parseInt(formData.totalCopies));
    bookFormData.append('availableCopies', parseInt(formData.availableCopies));

    // Use 'publishYear' (not 'publishedYear') to match backend - REQUIRED
    bookFormData.append('publishYear', parseInt(formData.publishedYear));

    if (formData.isbn) {
      bookFormData.append('isbn', formData.isbn);
    }

    if (formData.publisher) {
      bookFormData.append('publisher', formData.publisher);
    }

    // Handle cover image - check if it's a base64 string or file
    if (formData.coverImage) {
      if (formData.coverImage.startsWith('data:image')) {
        console.log('🖼️ Converting base64 image to blob...');
        // Convert base64 to blob
        const response = await fetch(formData.coverImage);
        const blob = await response.blob();
        bookFormData.append('coverImage', blob, 'cover.jpg');
        console.log('✅ Image converted, size:', blob.size, 'bytes');
      }
    }

    console.log('📤 Submitting book data...');
    // Log FormData contents
    for (let pair of bookFormData.entries()) {
      console.log(pair[0] + ':', pair[1]);
    }

    let result;
    if (editingBook) {
      result = await dispatch(updateBook({ id: editingBook._id, formData: bookFormData }));
    } else {
      result = await dispatch(createBook(bookFormData));
    }

    if ((editingBook ? updateBook : createBook).fulfilled.match(result)) {
      alert.success(`Book ${editingBook ? 'updated' : 'created'} successfully!`);
      setShowModal(false);
      dispatch(fetchBooks({ page: 1, limit: 1000 }));
    } else {
      console.error('❌ Failed to create book:', result.payload);
      alert.error(result.payload || `Failed to ${editingBook ? 'update' : 'create'} book`);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await alert.confirm({
      title: 'Delete Book?',
      text: 'Are you sure you want to delete this book? This action cannot be undone!',
      confirmButtonText: 'Yes, delete it!',
      icon: 'warning'
    });

    if (confirmed) {
      const result = await dispatch(deleteBook(id));
      if (deleteBook.fulfilled.match(result)) {
        alert.success('Book deleted successfully!');
        dispatch(fetchBooks({ page: 1, limit: 1000 }));
      } else {
        alert.error(result.payload || 'Failed to delete book');
      }
    }
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.isbn?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && books.length === 0) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Manage Books
          </h1>
          <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
            <FiPlus className="w-5 h-5" />
            Add New Book
          </button>
        </div>

        {/* Search */}
        <div className="card mb-6">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, author, or ISBN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Books Table */}
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">Cover</th>
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">Title</th>
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">Author</th>
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">ISBN</th>
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">Section</th>
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">Copies</th>
                <th className="text-left p-4 font-semibold text-gray-700 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12">
                    <FiBook className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No books found</p>
                  </td>
                </tr>
              ) : (
                filteredBooks.map((book) => (
                  <tr key={book._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="p-4">
                      <img
                        src={book.coverImage || '/placeholder-book.png'}
                        alt={book.title}
                        className="w-12 h-16 object-cover rounded"
                        onError={(e) => { e.target.src = '/placeholder-book.png'; }}
                      />
                    </td>
                    <td className="p-4 font-medium text-gray-800 dark:text-white">{book.title}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{book.author}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{book.isbn || 'N/A'}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{book.section?.name || 'N/A'}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">
                      {book.availableCopies}/{book.totalCopies}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(book)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(book._id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  {editingBook ? 'Edit Book' : 'Add New Book'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Cover Image */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cover Image
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-32 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center overflow-hidden">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <FiImage className="w-8 h-8 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-grow">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="input-field"
                        disabled={uploadingImage}
                      />
                      {uploadingImage && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
                    </div>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {/* Author */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Author *
                  </label>
                  <input
                    type="text"
                    name="author"
                    value={formData.author}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {/* ISBN & Publisher */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      ISBN
                    </label>
                    <input
                      type="text"
                      name="isbn"
                      value={formData.isbn}
                      onChange={handleInputChange}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Publisher
                    </label>
                    <input
                      type="text"
                      name="publisher"
                      value={formData.publisher}
                      onChange={handleInputChange}
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Published Year & Section */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Published Year *
                    </label>
                    <input
                      type="number"
                      name="publishedYear"
                      value={formData.publishedYear}
                      onChange={handleInputChange}
                      className="input-field"
                      min="1000"
                      max={new Date().getFullYear()}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Section *
                    </label>
                    <select
                      name="section"
                      value={formData.section}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      <option value="">Select Section</option>
                      {sections.map((section) => (
                        <option key={section._id} value={section._id}>
                          {section.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Total & Available Copies */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Total Copies *
                    </label>
                    <input
                      type="number"
                      name="totalCopies"
                      value={formData.totalCopies}
                      onChange={handleInputChange}
                      className="input-field"
                      min="1"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Available Copies *
                    </label>
                    <input
                      type="number"
                      name="availableCopies"
                      value={formData.availableCopies}
                      onChange={handleInputChange}
                      className="input-field"
                      min="0"
                      max={formData.totalCopies}
                      required
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="input-field min-h-[100px]"
                    rows="4"
                    required
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editingBook ? 'Update Book' : 'Add Book'}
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

export default ManageBooks;

