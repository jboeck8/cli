import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  UserCheck,
  Armchair,
  XCircle,
  AlertTriangle,
  CalendarDays,
  Clock,
  Users,
  Hash,
  MessageSquare,
  User,
  Phone,
  Mail,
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

export default function ReservationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [confirmModal, setConfirmModal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const reservation = useMemo(() => {
    // eslint-disable-next-line no-unused-vars
    const _ = refreshKey;
    return db.getReservation(id);
  }, [id, refreshKey]);

  const customer = useMemo(() => {
    if (!reservation) return null;
    return db.getCustomer(reservation.customerId);
  }, [reservation]);

  const table = useMemo(() => {
    if (!reservation) return null;
    const tables = db.getTables();
    return tables.find((t) => t.id === reservation.tableId) || null;
  }, [reservation]);

  if (!reservation) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/reservations')}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-slate-800">Reservation Not Found</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
          <p className="text-slate-500">This reservation does not exist or has been removed.</p>
          <button
            onClick={() => navigate('/reservations')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
          >
            Back to Reservations
          </button>
        </div>
      </div>
    );
  }

  function updateStatus(status) {
    db.updateReservation(id, { status });
    setRefreshKey((k) => k + 1);
    setConfirmModal(null);
  }

  function openConfirm(action, label) {
    setConfirmModal({ action, label });
  }

  const customerName = customer
    ? `${customer.firstName} ${customer.lastName}`
    : 'Unknown Customer';

  const isCancelled = reservation.status === 'cancelled';
  const isTerminal =
    reservation.status === 'completed' ||
    reservation.status === 'cancelled' ||
    reservation.status === 'no-show';

  return (
    <div>
      <Header title="Reservation Details" />
      <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/reservations')}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Reservation Details</h1>
            <p className="text-sm text-slate-500 font-mono">{reservation.refNumber}</p>
          </div>
        </div>
        <span
          className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[reservation.status] || 'bg-gray-100 text-gray-700'}`}
        >
          {STATUS_LABELS[reservation.status] || reservation.status}
        </span>
      </div>

      {/* Cancelled Banner */}
      {isCancelled && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-sm text-red-700 font-medium">
            This reservation has been cancelled.
          </p>
        </div>
      )}

      {/* Reservation Info Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-base font-semibold text-slate-700">Reservation Information</h2>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-blue-50">
              <Hash className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ref Number</p>
              <p className="text-sm font-mono text-slate-800 mt-0.5">{reservation.refNumber}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-orange-50">
              <CalendarDays className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Date</p>
              <p className="text-sm text-slate-800 mt-0.5">{reservation.date}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-purple-50">
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Time</p>
              <p className="text-sm text-slate-800 mt-0.5">{reservation.time}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-green-50">
              <Users className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Party Size</p>
              <p className="text-sm text-slate-800 mt-0.5">{reservation.partySize} guest{reservation.partySize !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-slate-100">
              <Armchair className="w-4 h-4 text-slate-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Table</p>
              <p className="text-sm text-slate-800 mt-0.5">
                {table ? `Table ${table.number} (seats ${table.capacity}) - ${table.type}` : 'Unassigned'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-slate-100">
              <CalendarDays className="w-4 h-4 text-slate-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Created At</p>
              <p className="text-sm text-slate-800 mt-0.5">
                {new Date(reservation.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          {reservation.specialRequests && (
            <div className="sm:col-span-2 flex items-start gap-3">
              <div className="mt-0.5 p-2 rounded-lg bg-orange-50">
                <MessageSquare className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Special Requests</p>
                <p className="text-sm text-slate-800 mt-0.5">{reservation.specialRequests}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Info Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-base font-semibold text-slate-700">Customer Information</h2>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-blue-50">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Name</p>
              <p className="text-sm text-slate-800 font-medium mt-0.5">{customerName}</p>
            </div>
          </div>

          {customer?.phone && (
            <div className="flex items-start gap-3">
              <div className="mt-0.5 p-2 rounded-lg bg-green-50">
                <Phone className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Phone</p>
                <p className="text-sm text-slate-800 mt-0.5">{customer.phone}</p>
              </div>
            </div>
          )}

          {customer?.email && (
            <div className="flex items-start gap-3">
              <div className="mt-0.5 p-2 rounded-lg bg-purple-50">
                <Mail className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Email</p>
                <p className="text-sm text-slate-800 mt-0.5">{customer.email}</p>
              </div>
            </div>
          )}

          {customer?.notes && (
            <div className="flex items-start gap-3">
              <div className="mt-0.5 p-2 rounded-lg bg-orange-50">
                <MessageSquare className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Customer Notes</p>
                <p className="text-sm text-slate-800 mt-0.5">{customer.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">Actions</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate('/reservations')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to List
          </button>

          {!isTerminal && (
            <button
              onClick={() => navigate(`/reservations/edit/${reservation.id}`)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit Reservation
            </button>
          )}

          {reservation.status === 'confirmed' && (
            <button
              onClick={() => updateStatus('arrived')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 rounded-lg transition-colors"
            >
              <UserCheck className="w-4 h-4" />
              Mark Arrived
            </button>
          )}

          {reservation.status === 'arrived' && (
            <button
              onClick={() => updateStatus('seated')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg transition-colors"
            >
              <Armchair className="w-4 h-4" />
              Mark Seated
            </button>
          )}

          {(reservation.status === 'confirmed' || reservation.status === 'arrived') && (
            <>
              <button
                onClick={() => openConfirm('no-show', 'Mark as No Show')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
              >
                <AlertTriangle className="w-4 h-4" />
                No Show
              </button>
              <button
                onClick={() => openConfirm('cancelled', 'Cancel Reservation')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
              >
                <XCircle className="w-4 h-4" />
                Cancel Reservation
              </button>
            </>
          )}
        </div>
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
            onClick={() => updateStatus(confirmModal.action)}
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
