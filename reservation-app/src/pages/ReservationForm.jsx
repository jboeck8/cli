import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, AlertCircle } from 'lucide-react';
import { db } from '../store/dataStore';
import Header from '../components/Header';

function generateTimeSlots(hours, interval) {
  const slots = [];
  if (!hours || hours.closed) return slots;

  const [openH, openM] = hours.open.split(':').map(Number);
  const [closeH, closeM] = hours.close.split(':').map(Number);
  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  for (let m = openMinutes; m <= closeMinutes - interval; m += interval) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    slots.push(`${hh}:${mm}`);
  }
  return slots;
}

function getDayKey(dateStr) {
  const date = new Date(dateStr + 'T12:00:00');
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[date.getDay()];
}

export default function ReservationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const settings = useMemo(() => db.getSettings(), []);
  const operatingHours = useMemo(() => db.getHours(), []);
  const customers = useMemo(() => db.getCustomers(), []);

  const today = new Date().toISOString().split('T')[0];
  const maxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + settings.advanceBookingDays);
    return d.toISOString().split('T')[0];
  }, [settings.advanceBookingDays]);

  const [form, setForm] = useState({
    customerId: '',
    date: today,
    time: '',
    partySize: settings.minPartySize,
    tableId: '',
    specialRequests: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Load existing reservation for edit mode
  useEffect(() => {
    if (isEdit) {
      const reservation = db.getReservation(id);
      if (reservation) {
        setForm({
          customerId: reservation.customerId,
          date: reservation.date,
          time: reservation.time,
          partySize: reservation.partySize,
          tableId: reservation.tableId,
          specialRequests: reservation.specialRequests || '',
        });
      } else {
        navigate('/reservations');
      }
    }
  }, [id, isEdit, navigate]);

  // Generate time slots based on selected date
  const timeSlots = useMemo(() => {
    if (!form.date) return [];
    const dayKey = getDayKey(form.date);
    const dayHours = operatingHours[dayKey];
    if (!dayHours || dayHours.closed) return [];
    return generateTimeSlots(dayHours, settings.timeSlotInterval);
  }, [form.date, operatingHours, settings.timeSlotInterval]);

  // Get available tables when date, time, and party size are set
  const availableTables = useMemo(() => {
    if (!form.date || !form.time || !form.partySize) return [];
    return db.getAvailableTables(
      form.date,
      form.time,
      Number(form.partySize),
      isEdit ? id : undefined
    );
  }, [form.date, form.time, form.partySize, isEdit, id]);

  // If selected table is no longer available, clear it
  useEffect(() => {
    if (form.tableId && availableTables.length > 0) {
      const stillAvailable = availableTables.some((t) => t.id === form.tableId);
      if (!stillAvailable) {
        setForm((prev) => ({ ...prev, tableId: '' }));
      }
    }
  }, [availableTables, form.tableId]);

  function handleChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // Reset downstream fields when upstream changes
      if (field === 'date') {
        next.time = '';
        next.tableId = '';
      }
      if (field === 'time' || field === 'partySize') {
        next.tableId = '';
      }
      return next;
    });
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validate() {
    const errs = {};
    if (!form.customerId) errs.customerId = 'Please select a customer.';
    if (!form.date) errs.date = 'Please select a date.';
    if (!form.time) errs.time = 'Please select a time.';
    if (
      !form.partySize ||
      Number(form.partySize) < settings.minPartySize ||
      Number(form.partySize) > settings.maxPartySize
    ) {
      errs.partySize = `Party size must be between ${settings.minPartySize} and ${settings.maxPartySize}.`;
    }
    if (!form.tableId) errs.tableId = 'Please select a table.';

    // Check if date is closed
    if (form.date) {
      const dayKey = getDayKey(form.date);
      const dayHours = operatingHours[dayKey];
      if (!dayHours || dayHours.closed) {
        errs.date = 'The restaurant is closed on this day.';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const payload = {
      customerId: form.customerId,
      date: form.date,
      time: form.time,
      partySize: Number(form.partySize),
      tableId: form.tableId,
      specialRequests: form.specialRequests.trim(),
    };

    if (isEdit) {
      db.updateReservation(id, payload);
    } else {
      db.createReservation(payload);
    }

    navigate('/reservations');
  }

  return (
    <div>
      <Header title={isEdit ? 'Edit Reservation' : 'New Reservation'} />
      <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/reservations')}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">
          {isEdit ? 'Edit Reservation' : 'Create Reservation'}
        </h1>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Customer */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Customer <span className="text-red-500">*</span>
            </label>
            <select
              value={form.customerId}
              onChange={(e) => handleChange('customerId', e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                errors.customerId ? 'border-red-400' : 'border-slate-300'
              }`}
            >
              <option value="">Select a customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} - {c.phone}
                </option>
              ))}
            </select>
            {errors.customerId && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.customerId}
              </p>
            )}
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.date}
                min={today}
                max={maxDate}
                onChange={(e) => handleChange('date', e.target.value)}
                className={`w-full px-3 py-2.5 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                  errors.date ? 'border-red-400' : 'border-slate-300'
                }`}
              />
              {errors.date && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.date}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Time <span className="text-red-500">*</span>
              </label>
              <select
                value={form.time}
                onChange={(e) => handleChange('time', e.target.value)}
                disabled={timeSlots.length === 0}
                className={`w-full px-3 py-2.5 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-slate-100 disabled:text-slate-400 ${
                  errors.time ? 'border-red-400' : 'border-slate-300'
                }`}
              >
                <option value="">
                  {timeSlots.length === 0 ? 'No slots available' : 'Select a time...'}
                </option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {errors.time && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.time}
                </p>
              )}
            </div>
          </div>

          {/* Party Size */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Party Size <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.partySize}
              min={settings.minPartySize}
              max={settings.maxPartySize}
              onChange={(e) => handleChange('partySize', e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                errors.partySize ? 'border-red-400' : 'border-slate-300'
              }`}
            />
            <p className="mt-1 text-xs text-slate-400">
              Min: {settings.minPartySize}, Max: {settings.maxPartySize}
            </p>
            {errors.partySize && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.partySize}
              </p>
            )}
          </div>

          {/* Table */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Table <span className="text-red-500">*</span>
            </label>
            {form.date && form.time && form.partySize ? (
              availableTables.length > 0 ? (
                <select
                  value={form.tableId}
                  onChange={(e) => handleChange('tableId', e.target.value)}
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                    errors.tableId ? 'border-red-400' : 'border-slate-300'
                  }`}
                >
                  <option value="">Select a table...</option>
                  {availableTables.map((t) => (
                    <option key={t.id} value={t.id}>
                      Table {t.number} (seats {t.capacity}) - {t.type}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-400 bg-slate-50">
                  No tables available for this date, time, and party size.
                </div>
              )
            ) : (
              <div className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-400 bg-slate-50">
                Select date, time, and party size to see available tables.
              </div>
            )}
            {errors.tableId && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.tableId}
              </p>
            )}
          </div>

          {/* Special Requests */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Special Requests
            </label>
            <textarea
              value={form.specialRequests}
              onChange={(e) => handleChange('specialRequests', e.target.value)}
              rows={3}
              placeholder="Any special requirements, dietary needs, celebrations..."
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/reservations')}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {isEdit ? 'Update Reservation' : 'Create Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}
