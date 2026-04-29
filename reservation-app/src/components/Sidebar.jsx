import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import {
  UtensilsCrossed,
  LayoutDashboard,
  CalendarDays,
  Users,
  Grid3X3,
  ClipboardList,
  Bell,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, managerOnly: false },
  { to: '/reservations', label: 'Reservations', icon: CalendarDays, managerOnly: false },
  { to: '/customers', label: 'Customers', icon: Users, managerOnly: false },
  { to: '/floor-plan', label: 'Floor Plan', icon: Grid3X3, managerOnly: false },
  { to: '/waitlist', label: 'Waitlist', icon: ClipboardList, managerOnly: false },
  { to: '/notifications', label: 'Notifications', icon: Bell, managerOnly: false },
  { to: '/reports', label: 'Reports', icon: BarChart3, managerOnly: true },
  { to: '/settings', label: 'Settings', icon: Settings, managerOnly: true },
];

export default function Sidebar() {
  const { user, logout, isManager } = useAuth();
  const navigate = useNavigate();
  const unreadCount = db.getUnreadCount();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleItems = navItems.filter((item) => !item.managerOnly || isManager);

  return (
    <aside className="w-64 min-h-screen bg-[#1e293b] text-slate-300 flex flex-col shrink-0">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">La Maison</h1>
            <p className="text-xs text-slate-500">Reservations</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="ml-auto min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="px-4 py-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-sm font-semibold text-white">
            {user?.name?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
            <span
              className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                isManager
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'bg-sky-500/15 text-sky-400'
              }`}
            >
              {user?.role === 'manager' ? 'Manager' : 'Staff'}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
