import { useState, useEffect, useCallback } from 'react';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import {
  ClipboardList,
  Plus,
  X,
  Bell,
  BellOff,
  Armchair,
  Trash2,
  Clock,
  Users,
  UserPlus,
  Phone,
  CheckCircle,
} from 'lucide-react';

function formatRelativeTime(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs} hr${diffHrs > 1 ? 's' : ''} ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

export default function Waitlist() {
  const [waitlist, setWaitlist] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ customerName: '', phone: '', partySize: '' });
  const [successMessage, setSuccessMessage] = useState('');

  const loadWaitlist = useCallback(() => {
    setWaitlist(db.getWaitlist());
  }, []);

  useEffect(() => {
    loadWaitlist();
    const timer = setInterval(loadWaitlist, 15000);
    return () => clearInterval(timer);
  }, [loadWaitlist]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.customerName.trim() || !formData.phone.trim() || !formData.partySize) return;
    db.addToWaitlist({
      customerName: formData.customerName.trim(),
      phone: formData.phone.trim(),
      partySize: parseInt(formData.partySize, 10),
    });
    setFormData({ customerName: '', phone: '', partySize: '' });
    setShowForm(false);
    loadWaitlist();
  };

  const handleNotify = (id) => {
    db.updateWaitlistEntry(id, { notified: true });
    loadWaitlist();
  };

  const handleSeat = (entry) => {
    db.removeFromWaitlist(entry.id);
    setSuccessMessage(`${entry.customerName} has been seated!`);
    loadWaitlist();
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleRemove = (entry) => {
    if (!window.confirm(`Remove ${entry.customerName} from the waitlist?`)) return;
    db.removeFromWaitlist(entry.id);
    loadWaitlist();
  };

  const totalWaiting = waitlist.filter((w) => w.status === 'waiting').length;

  return (
    <div>
      <Header title="Waitlist" />
      <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-header mb-0 flex items-center gap-3">
            <ClipboardList className="w-7 h-7 text-primary-600" />
            Waitlist
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {totalWaiting} {totalWaiting === 1 ? 'party' : 'parties'} waiting
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add to Waitlist'}
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm font-medium text-green-800">{successMessage}</p>
        </div>
      )}

      {/* Add to Waitlist Form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary-600" />
            Add to Waitlist
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
              <input
                type="text"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                placeholder="Enter name"
                required
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(555) 555-0100"
                required
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Party Size</label>
              <input
                type="number"
                value={formData.partySize}
                onChange={(e) => setFormData({ ...formData, partySize: e.target.value })}
                placeholder="2"
                min="1"
                max="20"
                required
                className="input-field"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button type="submit" className="btn-primary flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add to Waitlist
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Waitlist Table */}
      {waitlist.length === 0 ? (
        <div className="card text-center py-16">
          <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500 mb-1">No one on the waitlist</h3>
          <p className="text-sm text-gray-400">
            When guests are waiting for a table, they will appear here.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="table-header">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Party Size</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Wait Time</th>
                  <th className="px-4 py-3">Time Added</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {waitlist.map((entry, index) => (
                  <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-sm font-bold">
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{entry.customerName}</span>
                        {entry.notified && (
                          <span className="badge-blue">
                            <Bell className="w-3 h-3 mr-1" />
                            Notified
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-gray-700">
                        <Users className="w-4 h-4 text-gray-400" />
                        {entry.partySize}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {entry.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span className="font-medium">~{entry.estimatedWait} min</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatRelativeTime(entry.addedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {!entry.notified ? (
                          <button
                            onClick={() => handleNotify(entry.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                            title="Notify customer"
                          >
                            <Bell className="w-3.5 h-3.5" />
                            Notify
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-500 rounded-lg cursor-default">
                            <BellOff className="w-3.5 h-3.5" />
                            Notified
                          </span>
                        )}
                        <button
                          onClick={() => handleSeat(entry)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors"
                          title="Seat customer"
                        >
                          <Armchair className="w-3.5 h-3.5" />
                          Seat
                        </button>
                        <button
                          onClick={() => handleRemove(entry)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 rounded-lg transition-colors"
                          title="Remove from waitlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
