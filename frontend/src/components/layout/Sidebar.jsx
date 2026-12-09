import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Dna,
  Pill,
  Calendar,
  FileText,
  Users,
  ShieldCheck,
  LayoutDashboard,
  Activity,
  History,
  Settings,
  Database,
  Stethoscope,
  LogOut,
  Brain,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Badge } from '../common/Badge';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, isPatient, isDoctor, isAdmin, logout } = useAuth();

  const patientLinks = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/ml-lab', label: 'ML Precision Lab', icon: Brain },
    { to: '/genomic-vault', label: 'Genomic Vault', icon: Dna },
    { to: '/medicine-shopping', label: 'Medicine Catalog', icon: Pill },
    { to: '/prescriptions', label: 'My Prescriptions', icon: FileText },
    { to: '/appointments', label: 'Book Specialist', icon: Calendar },
    { to: '/safety-history', label: 'Safety Intercepts', icon: ShieldCheck },
  ];

  const doctorLinks = [
    { to: '/doctor/dashboard', label: 'Clinical Overview', icon: LayoutDashboard },
    { to: '/ml-lab', label: 'ML Precision Lab', icon: Brain },
    { to: '/doctor/patients', label: 'Patient Cohort', icon: Users },
    { to: '/doctor/prescriptions/new', label: 'Issue PGx Rx', icon: Stethoscope },
    { to: '/doctor/prescriptions', label: 'Prescription Records', icon: FileText },
    { to: '/doctor/reports', label: 'Genomic Reports', icon: Activity },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'System Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Directory', icon: Users },
    { to: '/admin/audit-logs', label: 'Audit Trail', icon: History },
    { to: '/admin/pgx-database', label: 'CPIC Database', icon: Database },
  ];

  const navLinks = isAdmin ? adminLinks : isDoctor ? doctorLinks : patientLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
              <Dna className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight leading-tight">
                Aarogya<span className="text-teal-400">AI</span>
              </h1>
              <p className="text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
                Pharmacogenomics
              </p>
            </div>
          </div>

          {user && (
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
              </div>
              <Badge variant={user.role?.toLowerCase()} size="sm">
                {user.role}
              </Badge>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {isAdmin ? 'Administration' : isDoctor ? 'Clinical Portal' : 'Patient Health Portal'}
          </div>

          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal-600 text-white font-semibold shadow-md shadow-teal-900/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
