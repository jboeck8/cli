import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import { Plus, Save, Trash2, Lock, Unlock, MousePointer, Edit3, Eye, Users } from 'lucide-react';

const TABLE_COLORS = {
  available: { bg: '#dcfce7', border: '#16a34a', text: '#15803d' },
  occupied: { bg: '#dbeafe', border: '#2563eb', text: '#1d4ed8' },
  reserved: { bg: '#fef9c3', border: '#ca8a04', text: '#a16207' },
  unavailable: { bg: '#fee2e2', border: '#dc2626', text: '#b91c1c' },
};

const TABLE_SIZES = {
  standard: { w: 80, h: 60 },
  booth: { w: 80, h: 70 },
  window: { w: 80, h: 60 },
  bar: { w: 55, h: 55 },
  large: { w: 110, h: 70 },
  private: { w: 110, h: 80 },
};

function getTableStatus(table, todayReservations) {
  if (table.status === 'unavailable') return 'unavailable';
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const res = todayReservations.find(r => {
    if (r.tableId !== table.id) return false;
    if (r.status === 'cancelled' || r.status === 'no-show' || r.status === 'completed') return false;
    const [h, m] = r.time.split(':').map(Number);
    const resMin = h * 60 + m;
    return currentMinutes >= resMin - 15 && currentMinutes <= resMin + 90;
  });
  if (!res) return 'available';
  if (res.status === 'seated') return 'occupied';
  return 'reserved';
}

function TableShape({ table, status, isSelected, onClick, onMouseDown, designMode }) {
  const colors = TABLE_COLORS[status] || TABLE_COLORS.available;
  const size = TABLE_SIZES[table.type] || TABLE_SIZES.standard;

  return (
    <g
      transform={`translate(${table.x}, ${table.y})`}
      onClick={() => onClick(table)}
      onMouseDown={designMode ? (e) => onMouseDown(e, table) : undefined}
      style={{ cursor: designMode ? 'grab' : 'pointer' }}
    >
      <rect
        x={0} y={0}
        width={size.w} height={size.h}
        rx={table.type === 'bar' ? 8 : table.type === 'booth' ? 4 : 12}
        fill={colors.bg}
        stroke={isSelected ? '#7c3aed' : colors.border}
        strokeWidth={isSelected ? 3 : 2}
        strokeDasharray={table.type === 'window' ? '6,3' : undefined}
      />
      <text x={size.w / 2} y={size.h / 2 - 6} textAnchor="middle" fontSize="14" fontWeight="bold" fill={colors.text}>
        T{table.number}
      </text>
      <text x={size.w / 2} y={size.h / 2 + 10} textAnchor="middle" fontSize="10" fill={colors.text}>
        <tspan>{table.type}</tspan>
      </text>
      <text x={size.w / 2} y={size.h / 2 + 22} textAnchor="middle" fontSize="10" fill={colors.text}>
        <tspan>👤 {table.capacity}</tspan>
      </text>
    </g>
  );
}

export default function FloorPlan() {
  const { isManager } = useAuth();
  const [tables, setTables] = useState(() => db.getTables());
  const [designMode, setDesignMode] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTable, setNewTable] = useState({ number: '', capacity: 2, type: 'standard' });
  const [message, setMessage] = useState('');
  const [tooltip, setTooltip] = useState(null);
  const svgRef = useRef(null);

  const today = new Date().toISOString().split('T')[0];
  const todayReservations = db.getReservationsByDate(today);
  const customers = db.getCustomers();

  const refreshTables = () => setTables(db.getTables());

  const handleTableClick = (table) => {
    setSelectedTable(table);
    if (!designMode) {
      const status = getTableStatus(table, todayReservations);
      const res = todayReservations.find(r => r.tableId === table.id && r.status !== 'cancelled' && r.status !== 'no-show' && r.status !== 'completed');
      let customerName = '';
      if (res) {
        const c = customers.find(cu => cu.id === res.customerId);
        customerName = c ? `${c.firstName} ${c.lastName}` : 'Unknown';
      }
      setTooltip({
        table,
        status,
        reservation: res,
        customerName,
      });
    }
  };

  const handleMouseDown = (e, table) => {
    if (!designMode) return;
    const svgRect = svgRef.current.getBoundingClientRect();
    setDragging(table.id);
    setDragOffset({
      x: e.clientX - svgRect.left - table.x,
      y: e.clientY - svgRect.top - table.y,
    });
    setSelectedTable(table);
  };

  const handleMouseMove = useCallback((e) => {
    if (!dragging || !svgRef.current) return;
    const svgRect = svgRef.current.getBoundingClientRect();
    const newX = Math.max(0, Math.min(680, e.clientX - svgRect.left - dragOffset.x));
    const newY = Math.max(0, Math.min(460, e.clientY - svgRect.top - dragOffset.y));
    setTables(prev => prev.map(t => t.id === dragging ? { ...t, x: Math.round(newX / 10) * 10, y: Math.round(newY / 10) * 10 } : t));
  }, [dragging, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  useEffect(() => {
    if (designMode) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [designMode, handleMouseMove, handleMouseUp]);

  const handleSave = () => {
    db.saveTables(tables);
    setMessage('Floor plan saved successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAddTable = () => {
    const num = parseInt(newTable.number);
    if (!num || num < 1) { setMessage('Enter a valid table number.'); return; }
    if (tables.some(t => t.number === num)) { setMessage('Table number already exists.'); return; }
    if (newTable.capacity < 1) { setMessage('Capacity must be at least 1.'); return; }
    const maxX = Math.max(...tables.map(t => t.x), 0);
    const created = db.createTable({
      number: num,
      capacity: parseInt(newTable.capacity),
      type: newTable.type,
      x: Math.min(maxX + 120, 600),
      y: 80,
      status: 'available',
    });
    refreshTables();
    setNewTable({ number: '', capacity: 2, type: 'standard' });
    setShowAddForm(false);
    setSelectedTable(created);
    setMessage('Table added!');
    setTimeout(() => setMessage(''), 2000);
  };

  const handleDeleteTable = () => {
    if (!selectedTable) return;
    if (!confirm(`Delete Table ${selectedTable.number}?`)) return;
    db.deleteTable(selectedTable.id);
    refreshTables();
    setSelectedTable(null);
    setMessage('Table deleted.');
    setTimeout(() => setMessage(''), 2000);
  };

  const handleToggleStatus = () => {
    if (!selectedTable) return;
    const newStatus = selectedTable.status === 'unavailable' ? 'available' : 'unavailable';
    db.updateTable(selectedTable.id, { status: newStatus });
    refreshTables();
    setSelectedTable({ ...selectedTable, status: newStatus });
    setMessage(`Table ${selectedTable.number} marked as ${newStatus}.`);
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div>
      <Header title="Floor Plan" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {isManager && (
              <button
                onClick={() => { setDesignMode(!designMode); setTooltip(null); setSelectedTable(null); }}
                className={designMode ? 'btn-warning flex items-center gap-2' : 'btn-secondary flex items-center gap-2'}
              >
                {designMode ? <><Eye size={16} /> View Mode</> : <><Edit3 size={16} /> Designer Mode</>}
              </button>
            )}
            {designMode && (
              <>
                <button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary flex items-center gap-2">
                  <Plus size={16} /> Add Table
                </button>
                <button onClick={handleSave} className="btn-success flex items-center gap-2">
                  <Save size={16} /> Save Layout
                </button>
              </>
            )}
          </div>
          {message && (
            <div className={`px-4 py-2 rounded-lg text-sm font-medium ${message.includes('error') || message.includes('already') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {message}
            </div>
          )}
        </div>

        {showAddForm && designMode && (
          <div className="card mb-4 flex items-end gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Table #</label>
              <input type="number" className="input-field w-24" value={newTable.number} onChange={e => setNewTable({ ...newTable, number: e.target.value })} min="1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input type="number" className="input-field w-24" value={newTable.capacity} onChange={e => setNewTable({ ...newTable, capacity: e.target.value })} min="1" max="20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select className="select-field w-32" value={newTable.type} onChange={e => setNewTable({ ...newTable, type: e.target.value })}>
                <option value="standard">Standard</option>
                <option value="booth">Booth</option>
                <option value="window">Window</option>
                <option value="bar">Bar</option>
                <option value="large">Large</option>
                <option value="private">Private</option>
              </select>
            </div>
            <button onClick={handleAddTable} className="btn-primary">Add</button>
            <button onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
          </div>
        )}

        <div className="flex gap-6">
          <div className="flex-1">
            <div className="card p-2">
              <svg
                ref={svgRef}
                viewBox="0 0 720 520"
                className="w-full floor-grid rounded-lg bg-gray-50"
                style={{ minHeight: 400 }}
              >
                <text x="360" y="20" textAnchor="middle" fontSize="14" fill="#9ca3af" fontWeight="500">
                  {designMode ? 'Designer Mode — Drag tables to reposition' : 'Floor Plan — Click a table for details'}
                </text>
                {tables.map(table => (
                  <TableShape
                    key={table.id}
                    table={table}
                    status={designMode ? table.status : getTableStatus(table, todayReservations)}
                    isSelected={selectedTable?.id === table.id}
                    onClick={handleTableClick}
                    onMouseDown={handleMouseDown}
                    designMode={designMode}
                  />
                ))}
              </svg>
            </div>

            {/* Legend */}
            <div className="flex gap-6 mt-3 justify-center text-sm">
              {Object.entries(TABLE_COLORS).map(([status, colors]) => (
                <div key={status} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{ background: colors.bg, border: `2px solid ${colors.border}` }} />
                  <span className="capitalize text-gray-600">{status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Side panel */}
          {(designMode && selectedTable) && (
            <div className="w-64 space-y-4">
              <div className="card">
                <h3 className="font-semibold mb-3">Table {selectedTable.number}</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">Type:</span> <span className="capitalize">{selectedTable.type}</span></p>
                  <p><span className="text-gray-500">Capacity:</span> {selectedTable.capacity}</p>
                  <p><span className="text-gray-500">Status:</span> <span className="capitalize">{selectedTable.status}</span></p>
                  <p><span className="text-gray-500">Position:</span> ({selectedTable.x}, {selectedTable.y})</p>
                </div>
                <div className="mt-4 space-y-2">
                  <button onClick={handleToggleStatus} className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
                    {selectedTable.status === 'unavailable' ? <><Unlock size={14} /> Mark Available</> : <><Lock size={14} /> Mark Unavailable</>}
                  </button>
                  <button onClick={handleDeleteTable} className="w-full btn-danger flex items-center justify-center gap-2 text-sm">
                    <Trash2 size={14} /> Delete Table
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tooltip for view mode */}
          {(!designMode && tooltip) && (
            <div className="w-72">
              <div className="card">
                <h3 className="font-semibold text-lg mb-3">Table {tooltip.table.number}</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">Type:</span> <span className="capitalize">{tooltip.table.type}</span></p>
                  <p><span className="text-gray-500">Capacity:</span> <Users size={14} className="inline" /> {tooltip.table.capacity} seats</p>
                  <p>
                    <span className="text-gray-500">Status:</span>{' '}
                    <span className={`badge ${tooltip.status === 'available' ? 'badge-green' : tooltip.status === 'occupied' ? 'badge-blue' : tooltip.status === 'reserved' ? 'badge-yellow' : 'badge-red'}`}>
                      {tooltip.status}
                    </span>
                  </p>
                  {tooltip.reservation && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="font-medium text-gray-700 mb-1">Current Reservation</p>
                      <p><span className="text-gray-500">Customer:</span> {tooltip.customerName}</p>
                      <p><span className="text-gray-500">Time:</span> {tooltip.reservation.time}</p>
                      <p><span className="text-gray-500">Party:</span> {tooltip.reservation.partySize} guests</p>
                      <p><span className="text-gray-500">Ref:</span> {tooltip.reservation.refNumber}</p>
                      <p><span className="text-gray-500">Status:</span> {tooltip.reservation.status}</p>
                    </div>
                  )}
                  {!tooltip.reservation && tooltip.status === 'available' && (
                    <p className="mt-3 pt-3 border-t text-green-600 text-sm">No reservation — table is free</p>
                  )}
                </div>
                <button onClick={() => setTooltip(null)} className="mt-3 text-sm text-gray-400 hover:text-gray-600">Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
