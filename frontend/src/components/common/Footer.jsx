import { Link } from 'react-router-dom';
import { FiBook, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-gray-300 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-4">
              <FiBook className="w-6 h-6 text-blue-500" />
              <span>Smart Library</span>
            </div>
            <p className="text-sm text-gray-400">
              A professional library management system for borrowing and returning books.
              Manage your reading journey with ease.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-blue-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-blue-400 transition-colors">
                  Browse Books
                </Link>
              </li>
              <li>
                <Link to="/sections" className="hover:text-blue-400 transition-colors">
                  Sections
                </Link>
              </li>
              <li>
                <Link to="/my-borrows" className="hover:text-blue-400 transition-colors">
                  My Borrows
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <FiMail className="w-4 h-4" />
                <span>info@smartlibrary.com</span>
              </li>
              <li className="flex items-center gap-2">
                <FiPhone className="w-4 h-4" />
                <span>+1 234 567 8900</span>
              </li>
              <li className="flex items-center gap-2">
                <FiMapPin className="w-4 h-4" />
                <span>123 Library St, Book City</span>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="text-white font-semibold mb-4">Library Hours</h3>
            <ul className="space-y-2 text-sm">
              <li>Monday - Friday: 8:00 AM - 8:00 PM</li>
              <li>Saturday: 9:00 AM - 6:00 PM</li>
              <li>Sunday: 10:00 AM - 4:00 PM</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Smart Library Management System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

