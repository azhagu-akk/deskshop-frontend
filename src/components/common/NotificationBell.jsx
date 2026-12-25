import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { getSocket } from '../../hooks/useSocket.js';
import { notificationService } from '../../services/platformServices.js';

export default function NotificationBell({ placement = 'bottom', variant = 'default' }) {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications', user?._id || 'anon', 'header'],
    queryFn: () => notificationService.list({ limit: 8 }),
    enabled: Boolean(user?._id),
    refetchInterval: 30000,
    refetchOnMount: 'always',
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;
    const onNew = () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    };
    socket.on('notification:new', onNew);
    return () => socket.off('notification:new', onNew);
  }, [queryClient]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  // Close dropdown when route changes
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const notifications = data?.data?.notifications || [];
  const unreadCount = data?.data?.unreadCount || 0;

  const handleReadAll = async () => {
    await notificationService.markAllRead();
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleRead = async (id) => {
    await notificationService.markRead(id);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleDelete = async (id) => {
    await notificationService.remove(id);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const popoverPosition =
    placement === 'top'
      ? 'fixed inset-x-3 bottom-32 z-50 sm:absolute sm:inset-x-auto sm:bottom-full sm:right-0 sm:top-auto sm:mb-3 sm:w-80'
      : 'fixed inset-x-3 top-[4.5rem] z-50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80';

  const buttonClasses =
    variant === 'floating'
      ? 'h-10 w-10 rounded-full border-slate-200/90 bg-white/90 shadow-lg shadow-slate-900/15 backdrop-blur-md hover:scale-105 hover:bg-white sm:h-11 sm:w-11 dark:border-slate-700/90 dark:bg-slate-900/90 dark:shadow-black/40 dark:hover:bg-slate-800'
      : 'h-9 w-9 rounded-xl border-slate-200 bg-white hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        title="Notifications"
        aria-expanded={open}
        className={`relative inline-flex items-center justify-center border text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white ${buttonClasses}`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className={`${popoverPosition} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleReadAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <ul className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto sm:max-h-72 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <li className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                No notifications yet.
              </li>
            ) : (
              notifications.map((n) => (
                <li
                  key={n._id}
                  className={`flex items-start justify-between gap-2 px-4 py-3 text-xs ${
                    n.isRead ? 'bg-white dark:bg-slate-900' : 'bg-brand-50/40 dark:bg-brand-500/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => !n.isRead && handleRead(n._id)}
                    className="flex-1 text-left"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-400">{n.message}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(n._id)}
                    className="text-slate-400 hover:text-rose-500"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>

          <div className="border-t border-slate-200 px-4 py-2 text-center dark:border-slate-800">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Open Notification Center
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
