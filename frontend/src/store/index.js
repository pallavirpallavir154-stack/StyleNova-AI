import { configureStore, createSlice } from '@reduxjs/toolkit';

// Auth Slice
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem('stylenova_token') || null,
    user: JSON.parse(localStorage.getItem('stylenova_user')) || null,
    isAuthenticated: !!localStorage.getItem('stylenova_token'),
  },
  reducers: {
    loginSuccess: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      localStorage.setItem('stylenova_token', action.payload.token);
      localStorage.setItem('stylenova_user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('stylenova_token');
      localStorage.removeItem('stylenova_user');
    },
    updateProfileSuccess: (state, action) => {
      state.user = action.payload;
      localStorage.setItem('stylenova_user', JSON.stringify(action.payload));
    }
  }
});

// App Config Slice (Dark Mode, Preferences)
const configSlice = createSlice({
  name: 'config',
  initialState: {
    darkMode: localStorage.getItem('stylenova_dark') === 'true' || false,
    sidebarCollapsed: false,
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('stylenova_dark', state.darkMode);
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    }
  }
});

export const { loginSuccess, logout, updateProfileSuccess } = authSlice.actions;
export const { toggleDarkMode, toggleSidebar } = configSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    config: configSlice.reducer,
  }
});
