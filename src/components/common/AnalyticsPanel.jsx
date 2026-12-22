import { Download, Loader2, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../../utils/format.js';
import DateInput from './DateInput.jsx';

const formatPeriodLabel = (period = '') => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
    const dt = new Date(`${period}T00:00:00`);
    return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  if (/^\d{4}-\d{2}$/.test(period)) {
    const [y, m] = period.split('-').map(Number);
    const dt = new Date(y, m - 1, 1);
    return dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  }
  return period;
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-bold text-slate-900 dark:text-white">{formatPeriodLabel(label)}</p>
      <p className="mt-1 text-slate-600 dark:text-slate-300">
        Revenue:{' '}
        <strong className="text-brand-600 dark:text-brand-400">
          {formatCurrency(row.revenue || 0, 'INR')}
        </strong>
      </p>
      <p className="text-slate-600 dark:text-slate-300">
        Bookings: <strong className="text-slate-900 dark:text-white">{row.bookings || 0}</strong>
      </p>
    </div>
  );
}

export default function AnalyticsPanel({
  title,
  subtitle,
  chartType = 'line',
  analyticsData,
  isLoading,
  granularity,
  onGranularityChange,
  fromDate,
  toDate,
  onFromChange,
  onToChange,
  onClearDates,
  onExportCsv,
}) {
  const series = (analyticsData?.data?.series || []).map((item) => ({
    ...item,
    displayPeriod: formatPeriodLabel(item.period),
  }));
  const summary = analyticsData?.data?.summary || {};

  return (
    <div className="card-surface space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {subtitle
              ? `${subtitle} · Filter by date range or switch between daily, weekly, and monthly views.`
              : 'Filter by date range or switch between daily, weekly, and monthly views.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="w-full space-y-1 sm:w-auto">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              From Date
            </label>
            <DateInput
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => onFromChange(e.target.value)}
              iconClassName="h-3.5 w-3.5"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="w-full space-y-1 sm:w-auto">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              To Date
            </label>
            <DateInput
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => onToChange(e.target.value)}
              iconClassName="h-3.5 w-3.5"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={onClearDates}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 sm:w-auto dark:border-slate-700 dark:bg-slate-900">
          {[
            ['day', 'Daily'],
            ['week', 'Weekly'],
            ['month', 'Monthly'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => onGranularityChange(value)}
              className={`flex-1 rounded-lg px-3 py-1 text-xs font-semibold transition sm:flex-none ${
                granularity === value
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Bookings</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {summary.totalBookings ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Revenue (INR)</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.totalRevenue ?? 0, 'INR')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Conversion</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {summary.conversionRate ?? 0}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Avg Booking</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.averageBookingValue ?? 0, 'INR')}
          </p>
        </div>
      </div>

      {/* Chart */}
      {isLoading ? (
        <div className="flex h-72 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
        </div>
      ) : series.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No analytics data found for the selected date range.
        </p>
      ) : (
        <>
          <div className="h-64 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={series} margin={{ top: 12, right: 20, left: 10, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis
                    dataKey="period"
                    tickFormatter={formatPeriodLabel}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={{ stroke: '#cbd5e1' }}
                    minTickGap={16}
                    dy={8}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={{ stroke: '#cbd5e1' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={56} />
                </BarChart>
              ) : (
                <LineChart data={series} margin={{ top: 12, right: 20, left: 10, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis
                    dataKey="period"
                    tickFormatter={formatPeriodLabel}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={{ stroke: '#cbd5e1' }}
                    minTickGap={16}
                    dy={8}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={{ stroke: '#cbd5e1' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    dot={{ r: 5, fill: '#4f46e5', stroke: '#fff', strokeWidth: 2 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Exact Date Breakdown Table */}
          <div className="overflow-x-auto border-t border-slate-100 pt-4 dark:border-slate-800">
            <table className="w-full min-w-[380px] text-left text-xs">
              <thead className="border-b text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Date / Period</th>
                  <th className="py-2 pr-4">Bookings</th>
                  <th className="py-2 text-right">Revenue (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {series.map((row) => (
                  <tr key={row.period}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                      {row.displayPeriod}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                      {row.bookings}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(row.revenue, 'INR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
