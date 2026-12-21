import { Building2, CheckCircle2 } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const highlights = [
  'Live seat occupancy & slot availability updates',
  'Transparent rule-based workspace matching',
  'Verified owners and transaction-safe bookings',
  'Pricing cleanly standardized in INR (₹)',
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2 dark:bg-slate-950">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.35),_transparent_55%)]" />
        <Link to="/" className="relative z-10 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg">
            <Building2 className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">DeskShop</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
            Find, manage, and monitor workspaces in real time.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            One platform for freelancers, growing startup teams, enterprises, and verified
            co-working space owners.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          DeskShop tracks room &amp; seat availability only — never user surveillance.
        </p>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <Link to="/" className="flex items-center gap-2 lg:invisible">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              DeskShop
            </span>
          </Link>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6 sm:pb-12">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
