import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import { Bell } from 'lucide-react';

export default function Header({ title }) {
  const { user, isManager } = useAuth();
  const navigate = useNavigate();
  const [now, setNow] = useState(new Date());
  const unreadCount = db.getUnreadCount();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
      {/* Page Title */}
      <h1 className="text-xl font-semibold text-slate-800">{title}</h1>

      {/* Right Side */}
      <div className="flex items-center gap-5">
        {/* Date/Time */}
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-700">{formattedDate}</p>
          <p className="text-xs text-slate-400">{formattedTime}</p>
        </div>

        {/* Role Badge */}
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${
            isManager
              ? 'bg-amber-100 text-amber-700'
              : 'bg-sky-100 text-sky-700'
          }`}
        >
          {user?.role === 'manager' ? 'Manager' : 'Staff'}
        </span>

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
