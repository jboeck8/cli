import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Grid3X3,
  ClipboardList,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  User,
  UtensilsCrossed,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard',     label: 'Dashboard',     icon: LayoutDashboard, managerOnly: false },
  { to: '/reservations',  label: 'Reservations',  icon: CalendarDays,    managerOnly: false },
  { to: '/customers',     label: 'Customers',     icon: Users,           managerOnly: false },
  { to: '/waitlist',      label: 'Waitlist',      icon: ClipboardList,   managerOnly: false },
  { to: '/floor-plan',    label: 'Floor Plan',    icon: Grid3X3,         managerOnly: false },
  { to: '/notifications', label: 'Notifications', icon: Bell,            managerOnly: false },
  { to: '/reports',       label: 'Reports',       icon: BarChart3,       managerOnly: true  },
];

export default function Sidebar() {
  const { user, logout, isManager } = useAuth();
  const navigate = useNavigate();
  const unreadCount = db.getUnreadCount();

  const handleLogout = () => { logout(); navigate('/login'); };

  const visible = navItems.filter(i => !i.managerOnly || isManager);

  return (
    <aside
      className="w-60 min-h-screen flex flex-col shrink-0 text-gray-300"
      style={{ backgroundColor: '#191A22' }}
    >
      {/* Logo / brand */}
      <div className="px-5 py-5 flex items-center gap-3" style={{ borderBottom: '1px solid #2a2b35' }}>
        <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center shrink-0">
          <UtensilsCrossed className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-tight">Gusteau's Bistro</p>
          <p className="text-gray-500 text-xs">Reservation System</p>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visible.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`
              }
              style={({ isActive }) =>
                !isActive ? { ':hover': { backgroundColor: '#252632' } } : {}
              }
              onMouseEnter={e => {
                if (!e.currentTarget.classList.contains('bg-orange-500')) {
                  e.currentTarget.style.backgroundColor = '#252632';
                }
              }}
              onMouseLeave={e => {
                if (!e.currentTarget.classList.contains('bg-orange-500')) {
                  e.currentTarget.style.backgroundColor = '';
                }
              }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 bg-orange-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Account Details section */}
      <div className="px-3 pb-4" style={{ borderTop: '1px solid #2a2b35' }}>
        <p className="px-3 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
          Account Details
        </p>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
            }`
          }
          onMouseEnter={e => { if (!e.currentTarget.classList.contains('bg-orange-500')) e.currentTarget.style.backgroundColor = '#252632'; }}
          onMouseLeave={e => { if (!e.currentTarget.classList.contains('bg-orange-500')) e.currentTarget.style.backgroundColor = ''; }}
        >
          <User className="w-4 h-4 shrink-0" />
          Profile
        </NavLink>

        {isManager && (
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
              }`
            }
            onMouseEnter={e => { if (!e.currentTarget.classList.contains('bg-orange-500')) e.currentTarget.style.backgroundColor = '#252632'; }}
            onMouseLeave={e => { if (!e.currentTarget.classList.contains('bg-orange-500')) e.currentTarget.style.backgroundColor = ''; }}
          >
            <Settings className="w-4 h-4 shrink-0" />
            Settings
          </NavLink>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white transition-colors"
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#252632'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign Out
        </button>

        {/* User chip at very bottom */}
        <div className="flex items-center gap-2 px-3 pt-3 mt-1" style={{ borderTop: '1px solid #2a2b35' }}>
          <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {user?.name?.charAt(0) || '?'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-300 truncate">{user?.name}</p>
            <p className="text-[10px] text-gray-500 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
