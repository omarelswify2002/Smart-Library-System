import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../config/api';

const initialState = {
  borrows: [],
  myBorrows: [],
  loading: false,
  error: null
};

export const borrowBook = createAsyncThunk(
  'borrows/borrowBook',
  async ({ bookId, borrowDays }, { rejectWithValue }) => {
    try {
      const response = await api.post('/borrows', { bookId, borrowDays });
      return response.data.borrow;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to borrow book');
    }
  }
);

export const returnBook = createAsyncThunk(
  'borrows/returnBook',
  async (borrowId, { rejectWithValue }) => {
    try {
      const response = await api.put(`/borrows/${borrowId}/return`);
      return response.data.borrow;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to return book');
    }
  }
);

export const fetchMyBorrows = createAsyncThunk(
  'borrows/fetchMyBorrows',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/borrows/my-borrows?${queryString}`);
      return response.data.borrows;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch borrows');
    }
  }
);

export const fetchAllBorrows = createAsyncThunk(
  'borrows/fetchAllBorrows',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/borrows?${queryString}`);
      return response.data.borrows;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch borrows');
    }
  }
);

const borrowSlice = createSlice({
  name: 'borrows',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(borrowBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(borrowBook.fulfilled, (state, action) => {
        state.loading = false;
        state.myBorrows.unshift(action.payload);
      })
      .addCase(borrowBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(returnBook.fulfilled, (state, action) => {
        const index = state.myBorrows.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.myBorrows[index] = action.payload;
        }
      })
      .addCase(fetchMyBorrows.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyBorrows.fulfilled, (state, action) => {
        state.loading = false;
        state.myBorrows = action.payload;
      })
      .addCase(fetchMyBorrows.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllBorrows.fulfilled, (state, action) => {
        state.borrows = action.payload;
      });
  }
});

export const { clearError } = borrowSlice.actions;
export default borrowSlice.reducer;

