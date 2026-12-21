import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { setSocketConnected } from '../store/slices/uiSlice.js';

const rawSocketUrl = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');
const SOCKET_URL = rawSocketUrl || undefined;

let socketInstance = null;

export const getSocket = () => socketInstance;

export const useSocketInit = () => {
  const dispatch = useDispatch();
  const accessToken = useSelector((state) => state.auth.accessToken);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      withCredentials: true,
      autoConnect: true,
      transports: ['websocket', 'polling'],
      auth: accessToken ? { token: accessToken } : {},
    });

    socketInstance = socket;

    const handleConnect = () => dispatch(setSocketConnected(true));
    const handleDisconnect = () => dispatch(setSocketConnected(false));

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.disconnect();
      socketInstance = null;
      dispatch(setSocketConnected(false));
    };
  }, [accessToken, dispatch]);
};
