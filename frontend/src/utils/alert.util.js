import Swal from 'sweetalert2';

// Custom SweetAlert2 configuration
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
});

// Alert utility object that mimics react-toastify API
const alert = {
  success: (message, options = {}) => {
    return Toast.fire({
      icon: 'success',
      title: message,
      ...options
    });
  },

  error: (message, options = {}) => {
    return Toast.fire({
      icon: 'error',
      title: message,
      ...options
    });
  },

  warning: (message, options = {}) => {
    return Toast.fire({
      icon: 'warning',
      title: message,
      ...options
    });
  },

  info: (message, options = {}) => {
    return Toast.fire({
      icon: 'info',
      title: message,
      ...options
    });
  },

  // Confirmation dialog
  confirm: async (options = {}) => {
    const result = await Swal.fire({
      title: options.title || 'Are you sure?',
      text: options.text || "You won't be able to revert this!",
      icon: options.icon || 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: options.confirmButtonText || 'Yes, do it!',
      cancelButtonText: options.cancelButtonText || 'Cancel',
      ...options
    });
    return result.isConfirmed;
  },

  // Loading alert
  loading: (message = 'Loading...') => {
    return Swal.fire({
      title: message,
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  },

  // Close loading
  close: () => {
    Swal.close();
  },

  // Custom alert
  custom: (options) => {
    return Swal.fire(options);
  }
};

export default alert;

