import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('cw-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return 'light';
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: getInitialTheme(),
    sidebarOpen: false,
    socketConnected: false,
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('cw-theme', state.theme);
      }
    },
    setTheme(state, action) {
      state.theme = action.payload;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('cw-theme', state.theme);
      }
    },
    setSidebarOpen(state, action) {
      state.sidebarOpen = action.payload;
    },
    setSocketConnected(state, action) {
      state.socketConnected = action.payload;
    },
  },
});

export const { toggleTheme, setTheme, setSidebarOpen, setSocketConnected } = uiSlice.actions;
export default uiSlice.reducer;
