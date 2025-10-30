import { io } from 'socket.io-client';
import store from '../store/store';
import { addNotification, fetchNotifications } from '../store/slices/notificationSlice';
import Swal from 'sweetalert2';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
  }

  connect(userId) {
    if (this.socket && this.connected) {
      console.log('🔌 Socket already connected');
      return;
    }

    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    console.log('🔌 Connecting to Socket.io server:', SOCKET_URL);
    console.log('👤 User ID:', userId);

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected successfully!');
      console.log('🆔 Socket ID:', this.socket.id);
      this.connected = true;

      // Join user's personal room
      if (userId) {
        console.log('🚪 Joining user room:', userId);
        this.socket.emit('join', userId);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      this.connected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    // Listen for new notifications
    this.socket.on('notification', (notification) => {
      console.log('🔔 New notification received:', notification);
      console.log('📊 Current Redux state before adding notification');

      // Add to Redux store (this will update unreadCount automatically)
      store.dispatch(addNotification(notification));
      console.log('✅ Notification added to Redux store');

      // Show SweetAlert2 notification
      Swal.fire({
        icon: this.getNotificationIcon(notification.type),
        title: notification.title,
        text: notification.message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 5000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.addEventListener('mouseenter', Swal.stopTimer);
          toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
      });
    });

    // Listen for borrow notifications
    this.socket.on('borrowSuccess', (data) => {
      console.log('📚 Borrow success event received:', data);

      Swal.fire({
        icon: 'success',
        title: 'Book Borrowed Successfully!',
        html: `
          <p><strong>${data.book}</strong></p>
          <p>Due date: ${new Date(data.dueDate).toLocaleDateString()}</p>
          <p>Check your email for details.</p>
        `,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 6000,
        timerProgressBar: true
      });

      // Refresh notifications to update count
      console.log('🔄 Refreshing notifications after borrow...');
      store.dispatch(fetchNotifications());
    });

    // Listen for return notifications
    this.socket.on('returnSuccess', (data) => {
      console.log('📖 Return success event received:', data);

      Swal.fire({
        icon: 'success',
        title: 'Book Returned Successfully!',
        text: `"${data.book}" has been returned.`,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true
      });

      // Refresh notifications to update count
      console.log('🔄 Refreshing notifications after return...');
      store.dispatch(fetchNotifications());
    });

    // Listen for due reminders
    this.socket.on('dueReminder', (data) => {
      console.log('⏰ Due reminder:', data);
      
      Swal.fire({
        icon: 'warning',
        title: 'Book Due Soon!',
        html: `
          <p><strong>${data.book}</strong></p>
          <p>Due in ${data.daysLeft} day(s)</p>
          <p>Please return it on time to avoid late fees.</p>
        `,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 7000,
        timerProgressBar: true
      });
      
      // Refresh notifications
      store.dispatch(fetchNotifications());
    });

    // Listen for overdue notices
    this.socket.on('overdueNotice', (data) => {
      console.log('🚨 Overdue notice:', data);
      
      Swal.fire({
        icon: 'error',
        title: 'Overdue Book!',
        html: `
          <p><strong>${data.book}</strong></p>
          <p>Overdue by ${data.daysLate} day(s)</p>
          <p>Please return it immediately!</p>
        `,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 8000,
        timerProgressBar: true
      });
      
      // Refresh notifications
      store.dispatch(fetchNotifications());
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      console.log('Socket disconnected manually');
    }
  }

  getNotificationIcon(type) {
    switch (type) {
      case 'borrow':
        return 'success';
      case 'return':
        return 'success';
      case 'reminder':
        return 'warning';
      case 'late':
        return 'error';
      default:
        return 'info';
    }
  }

  // Emit events
  emit(event, data) {
    if (this.socket && this.connected) {
      this.socket.emit(event, data);
    }
  }

  // Listen to custom events
  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  // Remove event listener
  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

export default new SocketService();

