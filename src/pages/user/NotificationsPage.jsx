import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import ActionIconButton from '../../components/common/ActionIconButton.jsx';
import BackButton from '../../components/common/BackButton.jsx';
import { AlertBanner } from '../../components/common/FormField.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getSocket } from '../../hooks/useSocket.js';
import { notificationService } from '../../services/platformServices.js';
import { parseApiError } from '../../utils/format.js';

export default function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [page, setPage] = useState(1);
  const limit = 30;

  const queryKey = ['notifications', user?._id || 'anon', 'page', filter, page, limit];

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey,
    queryFn: () =>
      notificationService.list({
        page,
        limit,
        ...(filter === 'unread' ? { isRead: false } : {}),
      }),
    enabled: Boolean(user?._id),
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

  const notifications = data?.data?.notifications || [];
  const unreadCount = data?.data?.unreadCount || 0;
  const meta = data?.meta;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <BackButton label="Back" />
      <div className="card-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-brand-600" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Notification Center
            </h1>
            {unreadCount > 0 && (
              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ActionIconButton
              icon={RefreshCw}
              variant="neutral"
              loading={isFetching}
              tooltip="Refresh notifications"
              onClick={() => refetch()}
            />
            {unreadCount > 0 && (
              <ActionIconButton
                icon={CheckCheck}
                variant="primary"
                tooltip="Mark all as read"
                onClick={async () => {
                  await notificationService.markAllRead();
                  queryClient.invalidateQueries({ queryKey: ['notifications'] });
                }}
              />
            )}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {[
            ['all', 'All'],
            ['unread', 'Unread'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFilter(id);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filter === id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 hover:text-black'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {isError && (
          <AlertBanner variant="error" className="mt-4">
            {parseApiError(error, 'Failed to load notifications.')}
          </AlertBanner>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <li className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                {filter === 'unread' ? 'No unread notifications.' : 'You are all caught up!'}
              </li>
            ) : (
              notifications.map((n) => (
                <li
                  key={n._id}
                  className={`flex items-start justify-between gap-4 rounded-xl px-3 py-3.5 transition ${
                    n.isRead
                      ? 'opacity-75'
                      : 'bg-brand-50/50 dark:bg-brand-500/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={async () => {
                      if (!n.isRead) {
                        await notificationService.markRead(n._id);
                        queryClient.invalidateQueries({ queryKey: ['notifications'] });
                      }
                    }}
                    className="flex flex-1 items-start gap-2.5 text-left"
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        n.isRead ? 'bg-slate-300 dark:bg-slate-600' : 'bg-brand-600'
                      }`}
                    />
                    <span>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </span>
                  </button>
                  <ActionIconButton
                    icon={Trash2}
                    variant="danger"
                    tooltip="Delete notification"
                    onClick={async () => {
                      await notificationService.remove(n._id);
                      queryClient.invalidateQueries({ queryKey: ['notifications'] });
                    }}
                  />
                </li>
              ))
            )}
          </ul>
        )}

        {!isLoading && meta && (
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={limit}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
