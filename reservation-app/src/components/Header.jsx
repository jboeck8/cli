import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import { Bell, Mail } from 'lucide-react';

export default function Header({ title }) {
  const { user, isManager } = useAuth();
  const navigate = useNavigate();
  const [now, setNow] = useState(new Date());
  const unreadCount = db.getUnreadCount();
  const profile = db.getProfile();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0">
      {/* Left: restaurant branding */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">G</span>
        </div>
        <div>
          <p className="font-bold text-gray-900 text-sm leading-tight">{profile.name}</p>
          <p className="text-xs text-gray-400">{title}</p>
        </div>
      </div>

      {/* Right: user + icons */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-1 text-sm text-gray-500">
          <span>{now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>

        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${isManager ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
          {user?.name}
        </span>

        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 bg-orange-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>

        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
          <Mail className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
