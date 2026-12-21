import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  ownerProfile: null,
  accessToken: null,
  isAuthenticated: false,
  isInitialized: false,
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
