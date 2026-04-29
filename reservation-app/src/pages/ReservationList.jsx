import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit,
  Eye,
  UserCheck,
  Armchair,
  XCircle,
  AlertTriangle,
  CalendarDays,
  Filter,
} from 'lucide-react';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import Modal from '../components/Modal';

const STATUS_COLORS = {
  confirmed: 'bg-blue-100 text-blue-800',
  arrived: 'bg-yellow-100 text-yellow-800',
  seated: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-700',
  'no-show': 'bg-red-100 text-red-800',
  cancelled: 'bg-red-100 text-red-800',
};

const STATUS_LABELS = {
  confirmed: 'Confirmed',
  arrived: 'Arrived',
  seated: 'Seated',
  completed: 'Completed',
  'no-show': 'No Show',
  cancelled: 'Cancelled',
};

export default function ReservationList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const today = new Date().toISOString().split('T')[0];
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || today);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmModal, setConfirmModal] = useState(null);

  const customers = useMemo(() => db.getCustomers(), []);
  const tables = useMemo(() => db.getTables(), []);
  const customerMap = useMemo(() => {
    const map = {};
    customers.forEach((c) => {
      map[c.id] = `${c.firstName} ${c.lastName}`;
    });
    return map;
  }, [customers]);
  const tableMap = useMemo(() => {
    const map = {};
    tables.forEach((t) => {
      map[t.id] = t.number;
    });
    return map;
  }, [tables]);

  const [refreshKey, setRefreshKey] = useState(0);

  const reservations = useMemo(() => {
    // eslint-disable-next-line no-unused-vars
    const _ = refreshKey;
    let list = dateFilter ? db.getReservationsByDate(dateFilter) : db.getReservations();

    if (statusFilter !== 'all') {
      list = list.filter((r) => r.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((r) => {
        const customerName = (customerMap[r.customerId] || '').toLowerCase();
        const ref = (r.refNumber || '').toLowerCase();
        return customerName.includes(q) || ref.includes(q);
      });
    }

    list.sort((a, b) => a.time.localeCompare(b.time));
    return list;
  }, [dateFilter, statusFilter, searchQuery, customerMap, refreshKey]);

  function handleDateChange(e) {
    const val = e.target.value;
    setDateFilter(val);
    setSearchParams((prev) => {
      if (val) prev.set('date', val);
      else prev.delete('date');
      return prev;
    });
  }

  function handleStatusChange(e) {
    const val = e.target.value;
    setStatusFilter(val);
    setSearchParams((prev) => {
      if (val !== 'all') prev.set('status', val);
      else prev.delete('status');
      return prev;
    });
  }

  function updateStatus(id, status) {
    db.updateReservation(id, { status });
    setRefreshKey((k) => k + 1);
    setConfirmModal(null);
  }

  function openConfirm(id, action, label) {
    setConfirmModal({ id, action, label });
  }

  return (
    <div>
      <Header title="Reservations" />
      <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div></div>
        <button
          onClick={() => navigate('/reservations/new')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Reservation
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1">
            <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="date"
              value={dateFilter}
              onChange={handleDateChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          <div className="flex items-center gap-2 flex-1">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={handleStatusChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="arrived">Arrived</option>
              <option value="seated">Seated</option>
              <option value="completed">Completed</option>
              <option value="no-show">No Show</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="flex items-center gap-2 flex-1">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by ref # or customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Ref #</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Customer</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Time</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Party Size</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Table #</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    No reservations found.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{r.refNumber}</td>
                    <td className="px-4 py-3 text-slate-800 font-medium">
                      {customerMap[r.customerId] || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.date}</td>
                    <td className="px-4 py-3 text-slate-600">{r.time}</td>
                    <td className="px-4 py-3 text-slate-600">{r.partySize}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {tableMap[r.tableId] != null ? `Table ${tableMap[r.tableId]}` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[r.status] || 'bg-gray-100 text-gray-700'}`}
                      >
                        {STATUS_LABELS[r.status] || r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 flex-wrap">
                        <button
                          onClick={() => navigate(`/reservations/${r.id}`)}
                          title="View"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {r.status !== 'completed' &&
                          r.status !== 'cancelled' &&
                          r.status !== 'no-show' && (
                            <button
                              onClick={() => navigate(`/reservations/edit/${r.id}`)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                        {r.status === 'confirmed' && (
                          <button
                            onClick={() => updateStatus(r.id, 'arrived')}
                            title="Mark Arrived"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-yellow-600 hover:bg-yellow-50 transition-colors"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        )}
                        {r.status === 'arrived' && (
                          <button
                            onClick={() => updateStatus(r.id, 'seated')}
                            title="Mark Seated"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                          >
                            <Armchair className="w-4 h-4" />
                          </button>
                        )}
                        {(r.status === 'confirmed' || r.status === 'arrived') && (
                          <>
                            <button
                              onClick={() =>
                                openConfirm(r.id, 'no-show', 'Mark as No Show')
                              }
                              title="No Show"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                            >
                              <AlertTriangle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                openConfirm(r.id, 'cancelled', 'Cancel Reservation')
                              }
                              title="Cancel"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {reservations.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-sm text-slate-500">
            Showing {reservations.length} reservation{reservations.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      <Modal
        isOpen={!!confirmModal}
        onClose={() => setConfirmModal(null)}
        title={confirmModal?.label || 'Confirm'}
      >
        <p className="text-sm text-slate-600 mb-6">
          Are you sure you want to{' '}
          {confirmModal?.action === 'no-show'
            ? 'mark this reservation as a no-show'
            : 'cancel this reservation'}
          ? This action cannot be undone.
        </p>
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={() => setConfirmModal(null)}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={() => updateStatus(confirmModal.id, confirmModal.action)}
            className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
          >
            {confirmModal?.label}
          </button>
        </div>
      </Modal>
    </div>
    </div>
  );
}
