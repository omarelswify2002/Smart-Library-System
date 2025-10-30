import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './slices/authSlice';
import bookReducer from './slices/bookSlice';
import sectionReducer from './slices/sectionSlice';
import borrowReducer from './slices/borrowSlice';
import notificationReducer from './slices/notificationSlice';
import userReducer from './slices/userSlice';
import uiReducer from './slices/uiSlice';

// Persist config for auth
const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['user', 'token', 'isAuthenticated']
};

const store = configureStore({
  reducer: {
    auth: persistReducer(authPersistConfig, authReducer),
    books: bookReducer,
    sections: sectionReducer,
    borrows: borrowReducer,
    notifications: notificationReducer,
    users: userReducer,
    ui: uiReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      }
    })
});

export const persistor = persistStore(store);
export default store;

