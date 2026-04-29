import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../store/dataStore';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import Modal from '../components/Modal';
import {
  Search,
  UserPlus,
  Edit,
  History,
  Trash2,
  Users,
  Phone,
  Mail,
  CalendarDays,
  StickyNote,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

export default function CustomerList() {
  const navigate = useNavigate();
  const { isManager } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('lastName');
  const [sortAsc, setSortAsc] = useState(true);
  const [historyCustomer, setHistoryCustomer] = useState(null);
  const [historyReservations, setHistoryReservations] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    setCustomers(db.getCustomers());
  }, []);

  // Build enriched customer list with reservation counts and last visit
  const enrichedCustomers = useMemo(() => {
    return customers.map((c) => {
      const reservations = db.getReservationsByCustomer(c.id);
      const completedOrPast = reservations.filter(
        (r) => r.status !== 'cancelled'
      );
      const sortedByDate = [...completedOrPast].sort(
        (a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)
      );
      return {
        ...c,
        reservationCount: completedOrPast.length,
        lastVisit: sortedByDate.length > 0 ? sortedByDate[0].date : null,
      };
    });
  }, [customers]);

  // Filter
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return enrichedCustomers;
    return enrichedCustomers.filter(
      (c) =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [enrichedCustomers, search]);

  // Sort
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = `${a.lastName} ${a.firstName}`.localeCompare(
          `${b.lastName} ${b.firstName}`
        );
      } else if (sortField === 'lastName') {
        cmp = a.lastName.localeCompare(b.lastName);
      } else if (sortField === 'phone') {
        cmp = a.phone.localeCompare(b.phone);
      } else if (sortField === 'email') {
        cmp = a.email.localeCompare(b.email);
      } else if (sortField === 'reservationCount') {
        cmp = a.reservationCount - b.reservationCount;
      } else if (sortField === 'lastVisit') {
        cmp = (a.lastVisit || '').localeCompare(b.lastVisit || '');
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [filtered, sortField, sortAsc]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field)
      return <ChevronUp className="w-3 h-3 text-slate-300" />;
    return sortAsc ? (
      <ChevronUp className="w-3 h-3 text-amber-500" />
    ) : (
      <ChevronDown className="w-3 h-3 text-amber-500" />
    );
  };

  const openHistory = (customer) => {
    const reservations = db.getReservationsByCustomer(customer.id);
    const sortedRes = [...reservations].sort(
      (a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)
    );
    setHistoryCustomer(customer);
    setHistoryReservations(sortedRes);
  };

  const handleDelete = (customer) => {
    db.deleteCustomer(customer.id);
    setCustomers(db.getCustomers());
    setDeleteConfirm(null);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${display}:${m} ${ampm}`;
  };

  const statusBadge = (status) => {
    const map = {
      confirmed: 'badge-blue',
      arrived: 'badge-purple',
      seated: 'badge-green',
      completed: 'badge-green',
      cancelled: 'badge-red',
      'no-show': 'badge-red',
    };
    return map[status] || 'badge-gray';
  };

  return (
    <div>
      <Header title="Customers" />
      <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
            <Users className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Customers</h1>
            <p className="text-sm text-slate-500">
              {enrichedCustomers.length} total customer
              {enrichedCustomers.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/customers/new')}
          className="btn-primary flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="card mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, or email..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Customer Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th
                  className="px-6 py-3 cursor-pointer select-none"
                  onClick={() => handleSort('lastName')}
                >
                  <div className="flex items-center gap-1">
                    Name <SortIcon field="lastName" />
                  </div>
                </th>
                <th
                  className="px-6 py-3 cursor-pointer select-none"
                  onClick={() => handleSort('phone')}
                >
                  <div className="flex items-center gap-1">
                    Phone <SortIcon field="phone" />
                  </div>
                </th>
                <th
                  className="px-6 py-3 cursor-pointer select-none"
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center gap-1">
                    Email <SortIcon field="email" />
                  </div>
                </th>
                <th
                  className="px-6 py-3 cursor-pointer select-none"
                  onClick={() => handleSort('reservationCount')}
                >
                  <div className="flex items-center gap-1">
                    # Reservations <SortIcon field="reservationCount" />
                  </div>
                </th>
                <th
                  className="px-6 py-3 cursor-pointer select-none"
                  onClick={() => handleSort('lastVisit')}
                >
                  <div className="flex items-center gap-1">
                    Last Visit <SortIcon field="lastVisit" />
                  </div>
                </th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-slate-400"
                  >
                    {search
                      ? 'No customers match your search.'
                      : 'No customers yet. Add your first customer.'}
                  </td>
                </tr>
              ) : (
                sorted.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-sm font-semibold text-orange-700">
                          {c.firstName.charAt(0)}
                          {c.lastName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {c.firstName} {c.lastName}
                          </p>
                          {c.notes && (
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <StickyNote className="w-3 h-3" />
                              {c.notes.length > 30
                                ? c.notes.substring(0, 30) + '...'
                                : c.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-600">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {c.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {c.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                        <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                        {c.reservationCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(c.lastVisit)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() =>
                            navigate(`/customers/edit/${c.id}`)
                          }
                          className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Edit customer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openHistory(c)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View history"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        {isManager && (
                          <button
                            onClick={() => setDeleteConfirm(c)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete customer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* History Modal */}
      <Modal
        isOpen={!!historyCustomer}
        onClose={() => setHistoryCustomer(null)}
        title={
          historyCustomer
            ? `Reservation History - ${historyCustomer.firstName} ${historyCustomer.lastName}`
            : 'Reservation History'
        }
      >
        {historyCustomer && (
          <div className="max-h-[400px] overflow-y-auto -mx-6 px-6">
            {historyReservations.length === 0 ? (
              <p className="text-slate-400 text-sm py-8 text-center">
                No reservation history found.
              </p>
            ) : (
              <div className="space-y-3 pb-2">
                {historyReservations.map((r) => {
                  const table = db.getTable(r.tableId);
                  return (
                    <div
                      key={r.id}
                      className="border border-slate-100 rounded-lg p-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-slate-800">
                          {formatDate(r.date)} at {formatTime(r.time)}
                        </span>
                        <span className={statusBadge(r.status)}>
                          {r.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Party of {r.partySize}</span>
                        {table && <span>Table {table.number}</span>}
                        <span className="text-slate-400">{r.refNumber}</span>
                      </div>
                      {r.specialRequests && (
                        <p className="text-xs text-slate-400 mt-1.5 italic">
                          {r.specialRequests}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Customer"
      >
        {deleteConfirm && (
          <div>
            <p className="text-sm text-slate-600 mb-4">
              Are you sure you want to delete{' '}
              <span className="font-semibold">
                {deleteConfirm.firstName} {deleteConfirm.lastName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
      </div>
    </div>
  );
}
