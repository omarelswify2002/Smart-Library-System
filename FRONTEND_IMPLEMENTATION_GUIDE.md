# Frontend Implementation Guide

This guide explains how to complete the frontend implementation for the Smart Library Management System.

## ✅ Already Completed

### Core Setup
- ✅ Redux Store with all slices (auth, books, sections, borrows, notifications, ui)
- ✅ API configuration with Axios interceptors
- ✅ Main App.jsx with routing structure
- ✅ Tailwind CSS configuration
- ✅ Main entry point (main.jsx) with Redux Provider

## 📋 Components to Implement

### 1. Layouts

#### `src/components/layouts/MainLayout.jsx`
Main layout for public and user pages with:
- Header with navigation
- Search bar
- User menu / Login button
- Notification bell icon
- Footer
- Outlet for child routes

#### `src/components/layouts/AdminLayout.jsx`
Admin dashboard layout with:
- Sidebar navigation
- Top bar with user info
- Main content area
- Outlet for admin routes

### 2. Common Components

#### `src/components/common/Navbar.jsx`
- Logo
- Navigation links (Home, Books, Sections)
- Search bar
- User dropdown (Profile, My Borrows, Notifications, Logout)
- Login/Register buttons (when not authenticated)
- Theme toggle (dark/light mode)

#### `src/components/common/Footer.jsx`
- Copyright information
- Quick links
- Social media links

#### `src/components/common/Loading.jsx`
- Spinner component for loading states

#### `src/components/common/ErrorMessage.jsx`
- Error display component

#### `src/components/common/Pagination.jsx`
- Reusable pagination component

### 3. Book Components

#### `src/components/books/BookCard.jsx`
Display book with:
- Cover image
- Title, author
- Section badge
- Rating stars
- Available copies indicator
- "View Details" and "Borrow" buttons

#### `src/components/books/BookGrid.jsx`
- Grid layout for book cards
- Loading skeleton
- Empty state

#### `src/components/books/BookFilters.jsx`
- Section filter dropdown
- Search input
- Sort options (newest, rating, most borrowed)
- Clear filters button

#### `src/components/books/ReviewForm.jsx`
- Star rating input
- Comment textarea
- Submit button

#### `src/components/books/ReviewList.jsx`
- Display all reviews
- User avatar and name
- Rating stars
- Comment
- Date

### 4. Page Components

#### `src/pages/Home.jsx`
- Hero section with search
- Featured books carousel
- Popular sections
- Statistics (total books, users, etc.)
- Call-to-action buttons

#### `src/pages/Books.jsx`
- Book filters sidebar
- Book grid
- Pagination
- Loading and error states

#### `src/pages/BookDetails.jsx`
- Large cover image with QR code
- Book information (title, author, ISBN, etc.)
- Section badge
- Average rating and reviews
- Borrow button (if available)
- Review section
- Recommendations section

#### `src/pages/Sections.jsx`
- Grid of section cards
- Each card shows:
  - Section name and description
  - Icon/color
  - Number of books
  - Link to filtered books

### 5. Authentication Pages

#### `src/pages/auth/Login.jsx`
- Email and password inputs
- Remember me checkbox
- Login button
- Links to Register and Forgot Password
- Form validation with react-hook-form

#### `src/pages/auth/Register.jsx`
- Name, email, password, confirm password inputs
- Phone and address (optional)
- Register button
- Link to Login
- Form validation

#### `src/pages/auth/ForgotPassword.jsx`
- Email input
- Send reset link button
- Success message

#### `src/pages/auth/ResetPassword.jsx`
- New password and confirm password inputs
- Reset button
- Form validation

### 6. User Pages

#### `src/pages/user/Profile.jsx`
- User information display
- Edit profile form
- Avatar upload
- Change password section
- Save button

#### `src/pages/user/MyBorrows.jsx`
- Tabs for Active and Returned borrows
- List of borrowed books with:
  - Book cover and title
  - Borrow date
  - Due date
  - Status badge (active/late/returned)
  - Days remaining/late
  - Return button (for active borrows)

#### `src/pages/user/Notifications.jsx`
- List of notifications
- Mark as read button
- Mark all as read button
- Delete notification
- Filter by read/unread
- Notification types with icons

### 7. Admin Pages

#### `src/pages/admin/Dashboard.jsx`
- Statistics cards:
  - Total books
  - Total users
  - Active borrows
  - Overdue books
- Charts:
  - Borrows by month (line chart)
  - Books by section (pie chart)
- Recent borrows table
- Most borrowed books
- Top rated books

#### `src/pages/admin/ManageBooks.jsx`
- Add new book button
- Books table with:
  - Cover image
  - Title, author
  - Section
  - Total/Available copies
  - Actions (Edit, Delete)
- Search and filter
- Pagination
- Modal for Add/Edit book form

#### `src/pages/admin/ManageSections.jsx`
- Add new section button
- Sections table
- Edit and delete actions
- Modal for Add/Edit section form

#### `src/pages/admin/ManageUsers.jsx`
- Users table with:
  - Name, email
  - Role
  - Active borrows count
  - Status (active/inactive)
  - Actions (Edit, Delete)
- Search and filter
- Pagination

#### `src/pages/admin/ManageBorrows.jsx`
- All borrows table
- Filter by status (active/returned/late)
- Search by user or book
- Mark as returned button
- Export to CSV

#### `src/pages/admin/Reports.jsx`
- Report type selector
- Date range picker
- Generate report button
- Export to CSV button
- Display report data in table

## 🎨 Styling Guidelines

### Colors
- Primary: Blue (#3B82F6)
- Success: Green (#10B981)
- Warning: Yellow (#F59E0B)
- Danger: Red (#EF4444)
- Gray shades for backgrounds and text

### Components
Use Tailwind CSS utility classes:
- Cards: `bg-white dark:bg-gray-800 rounded-lg shadow-md p-6`
- Buttons: `btn-primary`, `btn-secondary`, `btn-danger` (defined in index.css)
- Inputs: `input-field` (defined in index.css)

### Responsive Design
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

Use Tailwind responsive prefixes: `sm:`, `md:`, `lg:`, `xl:`

## 🔧 Implementation Tips

### 1. Use React Hook Form for Forms
```jsx
import { useForm } from 'react-hook-form';

const { register, handleSubmit, formState: { errors } } = useForm();
```

### 2. Use Redux Hooks
```jsx
import { useSelector, useDispatch } from 'react-redux';

const dispatch = useDispatch();
const { books, loading } = useSelector((state) => state.books);
```

### 3. Use React Router Hooks
```jsx
import { useNavigate, useParams } from 'react-router-dom';

const navigate = useNavigate();
const { id } = useParams();
```

### 4. Use Toast for Notifications
```jsx
import { toast } from 'react-toastify';

toast.success('Book borrowed successfully!');
toast.error('Failed to borrow book');
```

### 5. Handle Loading States
```jsx
{loading ? (
  <Loading />
) : (
  <BookGrid books={books} />
)}
```

### 6. Handle Errors
```jsx
{error && <ErrorMessage message={error} />}
```

## 📦 Additional Packages You May Need

```bash
npm install date-fns  # For date formatting
npm install clsx      # For conditional classNames
```

## 🚀 Quick Start Template

Here's a basic page template:

```jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks } from '../store/slices/bookSlice';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

const Books = () => {
  const dispatch = useDispatch();
  const { books, loading, error } = useSelector((state) => state.books);

  useEffect(() => {
    dispatch(fetchBooks());
  }, [dispatch]);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Books</h1>
      {/* Your content here */}
    </div>
  );
};

export default Books;
```

## 📝 Notes

1. All Redux actions are already created in the slices
2. API calls are configured in `src/config/api.js`
3. Protected routes are handled in `App.jsx`
4. Theme switching is managed in the UI slice
5. Socket.io can be integrated for real-time notifications

## 🎯 Priority Order

1. **High Priority**: Layouts, Navbar, Auth pages, Home, Books, BookDetails
2. **Medium Priority**: User pages (Profile, MyBorrows), Admin Dashboard
3. **Low Priority**: Admin management pages, Reports

This structure provides a complete, professional library management system. Start with the high-priority components and work your way down!

