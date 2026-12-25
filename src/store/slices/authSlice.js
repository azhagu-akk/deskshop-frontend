import { createSlice } from '@reduxjs/toolkit';

const TAB_SESSION_KEY = 'cw_tab_session';
const HAS_COOKIE_KEY = 'cw_has_cookie';

export const hasTabSession = () => {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(TAB_SESSION_KEY) === '1';
  } catch {
    return false;
  }
};

export const hasStoredCookieFlag = () => {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(HAS_COOKIE_KEY) === '1';
  } catch {
    return false;
  }
};

const markTabSessionActive = () => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(TAB_SESSION_KEY, '1');
    window.localStorage.setItem(HAS_COOKIE_KEY, '1');
  } catch {
    // Ignore storage errors (e.g. private mode restrictions)
  }
};

export const clearTabSessionMarkers = () => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(TAB_SESSION_KEY);
    window.localStorage.removeItem(HAS_COOKIE_KEY);
  } catch {
    // Ignore storage errors
  }
};

const initialState = {
  user: null,
  ownerProfile: null,
  accessToken: null,
  isAuthenticated: false,
  // Fresh tabs (no tab-scoped session) start initialized immediately so /login & / never block
  isInitialized: !hasTabSession(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, ownerProfile = null, accessToken } = action.payload;
      state.user = user;
      state.ownerProfile = ownerProfile;
      state.accessToken = accessToken || state.accessToken;
      state.isAuthenticated = Boolean(user);
      state.isInitialized = true;
      if (user) markTabSessionActive();
    },
    setAccessToken(state, action) {
      state.accessToken = action.payload;
    },
    setOwnerProfile(state, action) {
      state.ownerProfile = action.payload;
    },
    clearCredentials(state) {
      state.user = null;
      state.ownerProfile = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isInitialized = true;
      clearTabSessionMarkers();
    },
    markInitialized(state) {
      state.isInitialized = true;
    },
  },
});

export const {
  setCredentials,
  setAccessToken,
  setOwnerProfile,
  clearCredentials,
  markInitialized,
} = authSlice.actions;

export default authSlice.reducer;
