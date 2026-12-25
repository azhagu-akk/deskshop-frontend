import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { ROLES, VERIFICATION_STATUS } from '../constants/index.js';
import { healthCheck } from '../services/apiClient.js';
import { authService } from '../services/authService.js';
import {
  clearCredentials,
  clearTabSessionMarkers,
  hasStoredCookieFlag,
  hasTabSession,
  markInitialized,
  setCredentials,
} from '../store/slices/authSlice.js';

export const getRoleHomePath = (role) => {
  if (role === ROLES.ADMIN) return '/admin/dashboard';
  if (role === ROLES.OWNER) return '/owner/dashboard';
  return '/dashboard';
};

export const useAuth = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const auth = useSelector((state) => state.auth);

  const signOut = async () => {
    try {
      await authService.logout();
    } catch (_err) {
      // Clear local session regardless of network failure
    } finally {
      queryClient.clear();
      dispatch(clearCredentials());
    }
  };

  return {
    ...auth,
    isOwnerVerified:
      auth.user?.role === ROLES.OWNER &&
      auth.ownerProfile?.verificationStatus === VERIFICATION_STATUS.APPROVED,
    roleHomePath: getRoleHomePath(auth.user?.role),
    signOut,
  };
};

export const useAuthBootstrap = () => {
  const dispatch = useDispatch();
  const isInitialized = useSelector((state) => state.auth.isInitialized);
  const cleanupStartedRef = useRef(false);

  useEffect(() => {
    if (!hasTabSession()) {
      // Tab was closed and reopened: never restore previous user session.
      // Silently revoke any lingering cookie and warm up the backend in the background.
      if (!cleanupStartedRef.current) {
        cleanupStartedRef.current = true;
        if (hasStoredCookieFlag()) {
          clearTabSessionMarkers();
          authService.logoutStaleSession();
        } else {
          healthCheck().catch(() => {});
        }
      }
      if (!isInitialized) {
        dispatch(markInitialized());
      }
      return;
    }

    if (isInitialized) return;

    let active = true;
    authService
      .refresh()
      .then((res) => {
        if (!active) return;
        const payload = res?.data;
        if (payload?.user && payload?.accessToken) {
          dispatch(setCredentials(payload));
        } else {
          dispatch(clearCredentials());
        }
      })
      .catch(() => {
        if (active) {
          dispatch(clearCredentials());
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch, isInitialized]);
};
