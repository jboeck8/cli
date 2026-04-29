import { useState, useEffect, useCallback } from 'react';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import {
  Bell,
  CheckCircle,
  Clock,
  XCircle,
  Edit3,
  ClipboardList,
  CheckCheck,
  Inbox,
} from 'lucide-react';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'confirmation', label: 'Confirmations' },
  { key: 'reminder', label: 'Reminders' },
  { key: 'cancellation', label: 'Cancellations' },
  { key: 'modification', label: 'Modifications' },
  { key: 'waitlist', label: 'Waitlist' },
];

const TYPE_CONFIG = {
  confirmation: {
    icon: CheckCircle,
    color: 'text-green-600',
    bg: 'bg-green-100',
  },
  reminder: {
    icon: Clock,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  cancellation: {
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-100',
  },
  modification: {
    icon: Edit3,
    color: 'text-orange-600',
    bg: 'bg-orange-100',
  },
  waitlist: {
    icon: ClipboardList,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
};

function formatTimestamp(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');

  const loadNotifications = useCallback(() => {
    setNotifications(db.getNotifications());
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = (id) => {
    db.markNotificationRead(id);
    loadNotifications();
  };

  const handleMarkAllRead = () => {
    db.markAllNotificationsRead();
    loadNotifications();
  };

  const filtered = notifications
    .filter((n) => activeFilter === 'all' || n.type === activeFilter)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <Header title="Notifications" />
      <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-header mb-0 flex items-center gap-3">
            <Bell className="w-7 h-7 text-primary-600" />
            Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.key === 'all'
              ? notifications.length
              : notifications.filter((n) => n.type === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeFilter === tab.key
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span
                  className={`ml-2 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold ${
                    activeFilter === tab.key
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500 mb-1">No notifications</h3>
          <p className="text-sm text-gray-400">
            {activeFilter === 'all'
              ? 'You have no notifications yet.'
              : `No ${activeFilter} notifications found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notification) => {
            const config = TYPE_CONFIG[notification.type] || TYPE_CONFIG.confirmation;
            const Icon = config.icon;
            return (
              <button
                key={notification.id}
                onClick={() => !notification.read && handleMarkRead(notification.id)}
                className={`w-full text-left card p-4 flex items-start gap-4 transition-all ${
                  !notification.read
                    ? 'border-l-4 border-l-primary-500 bg-primary-50/30 hover:bg-primary-50/50'
                    : 'hover:bg-gray-50 opacity-75'
                }`}
              >
                {/* Icon */}
                <div
                  className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${config.bg}`}
                >
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm ${
                      !notification.read ? 'font-semibold text-gray-900' : 'text-gray-600'
                    }`}
                  >
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatTimestamp(notification.timestamp)}
                  </p>
                </div>

                {/* Unread Indicator */}
                {!notification.read && (
                  <span className="shrink-0 w-2.5 h-2.5 rounded-full bg-primary-500 mt-1.5" />
                )}
              </button>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
