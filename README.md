# 📚 Smart Library Management System (Borrowing-Based)

A professional, full-stack web application for managing a digital library with borrowing and returning functionality. Built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## 🌟 Features

### 👤 User Features
- **Authentication**: Register, Login, Logout with JWT
- **Email Verification**: Verify email address after registration
- **Password Reset**: Forgot password and reset functionality
- **Browse Books**: Search and filter books by title, author, section
- **Book Details**: View comprehensive book information with reviews and ratings
- **Borrow Books**: Borrow available books with automatic tracking
- **My Borrowed Books**: View active and returned books
- **Due Date Reminders**: Automatic notifications before and after due dates
- **Book Reviews**: Rate and review books
- **Recommendations**: Get personalized book recommendations
- **Profile Management**: Update profile information and avatar
- **Notifications**: Real-time in-app and email notifications

### 🧠 Admin Features
- **Dashboard**: Comprehensive statistics and analytics
  - Total books, users, sections
  - Active borrows and overdue books
  - Charts and graphs for borrowing trends
  - Most borrowed and top-rated books
- **Manage Books**: Add, edit, delete books with cover image upload
- **Manage Sections**: Create and organize book categories
- **Manage Users**: View and control user accounts
- **Manage Borrows**: Track all borrowing activities
- **Late Return Alerts**: Automatic overdue book tracking
- **Reports & Export**: Generate and export data in CSV format
- **QR Code Generation**: Unique QR codes for each book

### ⏰ Automated Features
- **Cron Jobs**: Daily checks for overdue books
- **Email Notifications**: Automated emails for:
  - Welcome messages
  - Email verification
  - Password reset
  - Borrow confirmations
  - Due date reminders
  - Overdue notices
  - Return confirmations
- **Real-time Updates**: Socket.io for live notifications

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email sending
- **Cloudinary** - Image storage
- **Socket.io** - Real-time communication
- **Node-cron** - Scheduled tasks
- **Express-validator** - Input validation
- **Multer** - File upload handling
- **QRCode** - QR code generation

### Frontend
- **React.js** - UI library
- **Vite** - Build tool
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Hook Form** - Form handling
- **React Icons** - Icon library
- **React Toastify** - Notifications
- **Recharts** - Charts and graphs
- **Framer Motion** - Animations
- **Headless UI** - Accessible components

## 📁 Project Structure

```
library system(borrowing)/
├── backend/
│   ├── controllers/        # Request handlers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Utility functions
│   ├── jobs/              # Cron jobs
│   ├── .env.example       # Environment variables template
│   ├── server.js          # Entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/    # Reusable components
    │   ├── pages/         # Page components
    │   ├── store/         # Redux store and slices
    │   ├── config/        # Configuration files
    │   ├── App.jsx        # Main app component
    │   └── main.jsx       # Entry point
    ├── public/
    ├── .env.example       # Environment variables template
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd "library system(borrowing)/backend"
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=Smart Library <noreply@smartlibrary.com>

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:5173
DEFAULT_BORROW_DAYS=14
REMINDER_DAYS_BEFORE=2
```

5. Start the server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd "library system(borrowing)/frontend"
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📊 Database Models

### User Model
- name, email, password (hashed)
- role (user/admin)
- avatar, phone, address
- borrowedBooks array
- email verification fields
- password reset fields

### Book Model
- title, author, ISBN
- section (reference to Section)
- description, publishYear, publisher
- coverImage, QR code
- totalCopies, availableCopies
- reviews array with ratings
- averageRating, totalBorrows

### Section Model
- name, description
- icon, color
- booksCount

### BorrowLog Model
- user, book (references)
- borrowDate, dueDate, returnDate
- status (active/returned/late/lost)
- reminderSent, lateNoticeSent
- daysLate

### Notification Model
- user (reference)
- type, title, message
- relatedBook, relatedBorrow
- isRead, readAt

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `GET /api/auth/verify-email/:token` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password
- `POST /api/auth/logout` - Logout user

### Books
- `GET /api/books` - Get all books (with filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book (Admin)
- `PUT /api/books/:id` - Update book (Admin)
- `DELETE /api/books/:id` - Delete book (Admin)
- `POST /api/books/:id/reviews` - Add review
- `GET /api/books/:id/recommendations` - Get recommendations

### Borrows
- `POST /api/borrows` - Borrow a book
- `PUT /api/borrows/:id/return` - Return a book
- `GET /api/borrows/my-borrows` - Get user's borrows
- `GET /api/borrows` - Get all borrows (Admin)
- `GET /api/borrows/overdue` - Get overdue borrows (Admin)

### Sections
- `GET /api/sections` - Get all sections
- `GET /api/sections/:id` - Get section by ID
- `POST /api/sections` - Create section (Admin)
- `PUT /api/sections/:id` - Update section (Admin)
- `DELETE /api/sections/:id` - Delete section (Admin)

### Users
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/change-password` - Change password
- `GET /api/users/borrowed-books` - Get borrowed books
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID (Admin)
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/reports` - Get reports
- `GET /api/admin/export/:type` - Export data (CSV)

## 🎨 UI/UX Features

- Clean and modern design with Tailwind CSS
- Responsive layout (mobile, tablet, desktop)
- Dark/Light mode support
- Smooth animations with Framer Motion
- Toast notifications for user feedback
- Loading states and error handling
- Accessible components with Headless UI
- Interactive charts with Recharts

## 📧 Email Configuration

For Gmail, you need to:
1. Enable 2-factor authentication
2. Generate an app-specific password
3. Use that password in EMAIL_PASSWORD

## ☁️ Cloudinary Setup

1. Create account at cloudinary.com
2. Get your cloud name, API key, and API secret
3. Add them to your .env file

## 🔄 Cron Jobs

The system runs automated checks:
- **Daily at midnight**: Check for overdue books
- **Hourly (dev mode)**: Check for overdue books

## 🤝 Contributing

This is a complete, production-ready library management system. Feel free to customize it for your needs.

## 📝 License

ISC

## 👨‍💻 Author

Smart Library Management System

---

**Note**: Make sure to configure all environment variables before running the application. Never commit your `.env` file to version control.

