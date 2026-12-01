import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath } from '../utils/academicFilters';

export function PublicLayout() {
  const { theme, toggleTheme } = useTheme();
  const { account } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/features', label: 'Features' },
    { to: '/about', label: 'About' },
    { to: '/help', label: 'Help' },
    { to: '/contact', label: 'Contact' },
    { to: '/login', label: 'Sign In' },
  ];

  const ctaTarget = account ? getDefaultDashboardPath(account.role) : '/register';
  const ctaLabel = account ? 'Workspace' : 'Get Started';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B19] dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#070B19]/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            SOUL Learn
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 dark:hover:text-white ${
                    active ? 'text-blue-600 underline underline-offset-8 dark:text-blue-400' : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={ctaTarget}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              {ctaLabel}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden dark:border-slate-800 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to={ctaTarget}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {ctaLabel}
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                SOUL Learn
              </p>
              <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                Where Learning Meets Innovation.
              </p>
              <p className="mt-3 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Built by SOUL — Soumadip Orbit Universal Labs for Classes 1–12 across WBBSE, CBSE, and ICSE schools in India.
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Platform</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/features" className="hover:text-slate-950 dark:hover:text-white">Features</Link></li>
                <li><Link to="/about" className="hover:text-slate-950 dark:hover:text-white">About SOUL</Link></li>
                <li><Link to="/help" className="hover:text-slate-950 dark:hover:text-white">Help & Guides</Link></li>
                <li><Link to="/contact" className="hover:text-slate-950 dark:hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Trust & Theme</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/privacy" className="hover:text-slate-950 dark:hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-slate-950 dark:hover:text-white">Terms of Service</Link></li>
                <li className="pt-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Midnight Navy'}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800 dark:text-slate-400">
            <p>© {new Date().getFullYear()} SOUL — Soumadip Orbit Universal Labs. All rights reserved.</p>
            <p>Child-safe educational ecosystem · DPDP aligned</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
