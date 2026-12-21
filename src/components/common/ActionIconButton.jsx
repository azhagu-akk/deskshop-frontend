import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  approve:
    'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700',
  reject:
    'border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white',
  warning:
    'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-600 hover:text-white dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white',
  amber:
    'border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500 dark:hover:text-white',
  primary:
    'bg-brand-600 text-white shadow-sm hover:bg-brand-700',
  neutral:
    'border border-slate-300 bg-white text-slate-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/15 dark:hover:text-brand-200',
  danger:
    'border border-transparent text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300',
};

export default function ActionIconButton({
  icon: Icon,
  tooltip,
  ariaLabel,
  variant = 'neutral',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      title={tooltip}
      aria-label={ariaLabel || tooltip}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-45 ${variantCls} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
    </button>
  );
}
