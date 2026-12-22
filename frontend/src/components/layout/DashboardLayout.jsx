import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Dna, LogOut, Menu, ShoppingCart, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../context/CartContext';
import { MedicineSearch } from '../shop/MedicineSearch';

const LINKS = {
  PATIENT: [
    { to: '/dashboard', label: 'Home' },
    { to: '/medicine-shopping', label: 'Medicines' },
    { to: '/appointments', label: 'Book Doctor' },
    { to: '/prescriptions', label: 'Prescriptions' },
    { to: '/genomic-vault', label: 'DNA Report' },
    { to: '/safety-history', label: 'Safety Checks' },
    { to: '/ml-lab', label: 'Risk & Dose Lab' },
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Home' },
    { to: '/doctor/patients', label: 'Patients' },
    { to: '/doctor/prescriptions/new', label: 'Write Prescription' },
    { to: '/doctor/prescriptions', label: 'Prescriptions' },
    { to: '/doctor/reports', label: 'Reports' },
    { to: '/ml-lab', label: 'Risk & Dose Lab' },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Home' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/audit-logs', label: 'Audit Trail' },
    { to: '/admin/pgx-database', label: 'Gene Database' },
  ],
};

const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6';
const iconButton =
  'relative flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

export const DashboardLayout = () => {
  const { user, isDoctor, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isPatient = !isDoctor && !isAdmin;
  const links = LINKS[isAdmin ? 'ADMIN' : isDoctor ? 'DOCTOR' : 'PATIENT'];
  // The home page has its own large search box.
  const showSearch = isPatient && pathname !== '/dashboard';

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className={`${container} flex h-16 items-center gap-3`}>
          <button
            type="button"
            className={`${iconButton} -ml-2 lg:hidden`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link to={links[0].to} className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Dna className="h-6 w-6" />
            </span>
            <span className="hidden text-xl font-extrabold tracking-tight text-slate-900 min-[380px]:inline">
              Aarogya<span className="text-teal-700">AI</span>
            </span>
          </Link>

          <div className="mx-auto hidden w-full max-w-xl px-6 md:block">{showSearch && <MedicineSearch />}</div>

          <div className="ml-auto flex flex-shrink-0 items-center gap-1">
            {isPatient && (
              <Link to="/cart" className={iconButton} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
                <ShoppingCart className="h-6 w-6" />
                {count > 0 && (
                  <span className="absolute right-0 top-0 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-orange-600 px-1 text-xs font-bold text-white">
                    {count}
                  </span>
                )}
              </Link>
            )}
            <span className="hidden px-2 text-sm font-semibold text-slate-800 sm:block">{user?.name}</span>
            <button type="button" onClick={logout} className={`${iconButton} sm:w-auto sm:gap-2 sm:px-3`} aria-label="Sign out">
              <LogOut className="h-5 w-5" />
              <span className="hidden text-sm font-semibold sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {showSearch && (
          <div className={`${container} pb-3 md:hidden`}>
            <MedicineSearch />
          </div>
        )}

        <nav aria-label="Main" className={`border-t border-slate-200 lg:block ${menuOpen ? '' : 'hidden'}`}>
          <div className={`${container} flex flex-col py-2 lg:flex-row lg:gap-8 lg:py-0`}>
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-3 text-base font-medium transition-colors lg:rounded-none lg:border-b-[3px] lg:px-0 lg:text-[15px] ${
                    isActive
                      ? 'bg-teal-50 font-semibold text-teal-800 lg:border-teal-700 lg:bg-transparent'
                      : 'text-slate-700 hover:text-teal-800 lg:border-transparent'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className={`${container} py-6 sm:py-8`}>
        <Outlet />
      </main>
    </div>
  );
};
