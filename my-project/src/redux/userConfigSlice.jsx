// src/redux/userConfigSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../services/apiService';

// --- Async Thunks ---

export const fetchUsers = createAsyncThunk('userConfig/fetchUsers', async (filters = {}) => {
  const query = new URLSearchParams(filters).toString();
  const res = await apiService.request(`/admin/users/?${query}`);
  return res;
});

export const createUser = createAsyncThunk('userConfig/createUser', async (userData) => {
  const res = await apiService.request('/admin/users/', {
    method: 'POST',
    body: userData,
  });
  return res;
});

export const updateUser = createAsyncThunk('userConfig/updateUser', async ({ id, userData }) => {
  await apiService.updateUser(id, userData);
  return { id, ...userData };  // merge for manual update
});

export const deleteUser = createAsyncThunk('userConfig/deleteUser', async (id) => {
  await apiService.deleteUser(id);
  return id;
});

export const getUserById = createAsyncThunk('userConfig/getUserById', async (id) => {
  const res = await apiService.getUserById(id);
  return res;
});

// --- Slice ---

const userConfigSlice = createSlice({
  name: 'userConfig',
  initialState: {
    users: [],
    selectedUser: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    clearSelectedUser(state) {
      state.selectedUser = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })

      // Create
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload);
      })

      // Update
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex(user => user.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = {
            ...state.users[index],
            ...action.payload,
          };
        }
      })

      // Delete
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(user => user.id !== action.payload);
      })

      // Get by ID
      .addCase(getUserById.fulfilled, (state, action) => {
        state.selectedUser = action.payload;
      });
  },
});

export const { clearSelectedUser } = userConfigSlice.actions;

export default userConfigSlice.reducer;
