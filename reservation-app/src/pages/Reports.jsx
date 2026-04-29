import { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { Download, FileText, ShieldAlert, Calendar, TrendingUp, Users, DollarSign } from 'lucide-react';

const COLORS = ['#3b82f6', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899'];
const AVG_SPEND_PER_GUEST = 45;

function formatDate(d) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Reports() {
  const { isManager } = useAuth();
  const [tab, setTab] = useState('summary');
  const [rangeType, setRangeType] = useState('last30');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  if (!isManager) {
    return (
      <div>
        <Header title="Reports & Analytics" />
        <div className="p-6"><div className="card text-center py-12">
          <ShieldAlert size={48} className="mx-auto text-red-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
          <p className="text-gray-500 mt-2">Reports are only available to restaurant managers.</p>
        </div></div>
      </div>
    );
  }

  const { startDate, endDate } = useMemo(() => {
    const today = new Date();
    let s, e;
    e = today.toISOString().split('T')[0];
    if (rangeType === 'today') {
      s = e;
    } else if (rangeType === 'week') {
      const d = new Date(today);
      d.setDate(d.getDate() - d.getDay());
      s = d.toISOString().split('T')[0];
    } else if (rangeType === 'month') {
      s = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    } else if (rangeType === 'last30') {
      const d = new Date(today);
      d.setDate(d.getDate() - 30);
      s = d.toISOString().split('T')[0];
    } else {
      s = customStart || e;
      e = customEnd || e;
    }
    return { startDate: s, endDate: e };
  }, [rangeType, customStart, customEnd]);

  const stats = useMemo(() => db.getReservationStats(startDate, endDate), [startDate, endDate]);

  const barData = stats.dailyData.map(d => ({
    date: formatDate(d.date),
    Completed: d.completed,
    Cancelled: d.cancelled,
    'No Show': d.noShow,
  }));

  const pieData = [
    { name: 'New Customers', value: stats.newCustomers },
    { name: 'Returning', value: stats.returningCustomers },
  ];

  const lineData = stats.dailyData.map(d => ({
    date: formatDate(d.date),
    Guests: d.guests,
    Revenue: d.guests * AVG_SPEND_PER_GUEST,
  }));

  // Top customers
  const topCustomers = useMemo(() => {
    const allRes = db.getReservations().filter(r => r.date >= startDate && r.date <= endDate && r.status !== 'cancelled');
    const counts = {};
    allRes.forEach(r => { counts[r.customerId] = (counts[r.customerId] || 0) + 1; });
    const customers = db.getCustomers();
    return Object.entries(counts)
      .map(([cid, count]) => {
        const c = customers.find(cu => cu.id === cid);
        return { name: c ? `${c.firstName} ${c.lastName}` : 'Unknown', visits: count };
      })
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 10);
  }, [startDate, endDate]);

  const exportCSV = () => {
    let csv = 'Date,Total,Completed,Cancelled,No Show,Guests\n';
    stats.dailyData.forEach(d => {
      csv += `${d.date},${d.total},${d.completed},${d.cancelled},${d.noShow},${d.guests}\n`;
    });
    csv += `\nSummary\nTotal Reservations,${stats.total}\nCompleted,${stats.completed}\nCancelled,${stats.cancelled}\nNo Shows,${stats.noShows}\nAvg Party Size,${stats.avgPartySize}\nTotal Guests,${stats.totalGuests}\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservation-report-${startDate}-to-${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    window.print();
  };

  const tabs = [
    { id: 'summary', label: 'Reservation Summary', icon: Calendar },
    { id: 'customers', label: 'Customer Analytics', icon: Users },
    { id: 'revenue', label: 'Revenue Projections', icon: DollarSign },
  ];

  const estimatedRevenue = stats.totalGuests * AVG_SPEND_PER_GUEST;
  const daysInRange = Math.max(1, stats.dailyData.length);
  const dailyAvgGuests = stats.totalGuests / daysInRange;
  const projectedMonthlyRevenue = dailyAvgGuests * 30 * AVG_SPEND_PER_GUEST;

  return (
    <div>
      <Header title="Reports & Analytics" />
      <div className="p-6">
        {/* Date Range */}
        <div className="card mb-6 no-print">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-gray-500">Period:</span>
            {[
              { id: 'today', label: 'Today' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
              { id: 'last30', label: 'Last 30 Days' },
              { id: 'custom', label: 'Custom' },
            ].map(r => (
              <button
                key={r.id}
                onClick={() => setRangeType(r.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${rangeType === r.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {r.label}
              </button>
            ))}
            {rangeType === 'custom' && (
              <div className="flex items-center gap-2 ml-2">
                <input type="date" className="input-field w-auto text-sm" value={customStart} onChange={e => setCustomStart(e.target.value)} />
                <span className="text-gray-400">to</span>
                <input type="date" className="input-field w-auto text-sm" value={customEnd} onChange={e => setCustomEnd(e.target.value)} />
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit no-print">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t.id ? 'bg-white shadow text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'summary' && (
          <div>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              {[
                { label: 'Total Reservations', value: stats.total, color: 'text-primary-600' },
                { label: 'Completed', value: stats.completed, color: 'text-green-600' },
                { label: 'Cancelled', value: stats.cancelled, color: 'text-yellow-600' },
                { label: 'No Shows', value: stats.noShows, color: 'text-red-600' },
                { label: 'Total Guests', value: stats.totalGuests, color: 'text-purple-600' },
              ].map(c => (
                <div key={c.label} className="card text-center">
                  <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{c.label}</p>
                </div>
              ))}
            </div>

            {/* Bar Chart */}
            <div className="card mb-6">
              <h3 className="font-semibold mb-4">Daily Reservation Breakdown</h3>
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" fontSize={11} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Completed" fill="#10b981" />
                    <Bar dataKey="Cancelled" fill="#f59e0b" />
                    <Bar dataKey="No Show" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-center py-8">No data for selected period.</p>
              )}
            </div>

            {/* Export */}
            <div className="flex gap-3 no-print">
              <button onClick={exportCSV} className="btn-primary flex items-center gap-2"><Download size={16} /> Export CSV</button>
              <button onClick={exportPDF} className="btn-secondary flex items-center gap-2"><FileText size={16} /> Print / PDF</button>
            </div>
          </div>
        )}

        {tab === 'customers' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="card">
                <h3 className="font-semibold mb-4">New vs. Returning Customers</h3>
                {(pieData[0].value + pieData[1].value > 0) ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-400 text-center py-8">No data.</p>
                )}
              </div>

              <div className="card">
                <h3 className="font-semibold mb-4">Key Metrics</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Average Party Size</p>
                    <p className="text-2xl font-bold text-primary-600">{stats.avgPartySize}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Unique Customers</p>
                    <p className="text-2xl font-bold text-green-600">{stats.newCustomers + stats.returningCustomers}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">New Customers</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.newCustomers}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Returning Customers</p>
                    <p className="text-2xl font-bold text-orange-600">{stats.returningCustomers}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold mb-4">Top Customers by Visits</h3>
                {topCustomers.length > 0 ? (
                  <div className="space-y-2">
                    {topCustomers.map((c, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-gray-700">{i + 1}. {c.name}</span>
                        <span className="badge-blue">{c.visits} visits</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No data.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'revenue' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="card text-center">
                <p className="text-sm text-gray-500">Estimated Revenue (Period)</p>
                <p className="text-3xl font-bold text-green-600">${estimatedRevenue.toLocaleString()}</p>
                <p className="text-xs text-gray-400 mt-1">Based on ${AVG_SPEND_PER_GUEST}/guest average</p>
              </div>
              <div className="card text-center">
                <p className="text-sm text-gray-500">Daily Avg Guests</p>
                <p className="text-3xl font-bold text-primary-600">{dailyAvgGuests.toFixed(1)}</p>
              </div>
              <div className="card text-center">
                <p className="text-sm text-gray-500">Projected Monthly Revenue</p>
                <p className="text-3xl font-bold text-purple-600">${Math.round(projectedMonthlyRevenue).toLocaleString()}</p>
                <p className="text-xs text-gray-400 mt-1">Based on current daily average</p>
              </div>
            </div>

            <div className="card mb-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp size={18} /> Guest Volume & Revenue Trend</h3>
              {lineData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" fontSize={11} />
                    <YAxis yAxisId="left" allowDecimals={false} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={v => `$${v}`} />
                    <Tooltip formatter={(value, name) => name === 'Revenue' ? `$${value.toLocaleString()}` : value} />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="Guests" stroke="#3b82f6" strokeWidth={2} dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="Revenue" stroke="#10b981" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-center py-8">No data for selected period.</p>
              )}
            </div>

            <div className="flex gap-3 no-print">
              <button onClick={exportCSV} className="btn-primary flex items-center gap-2"><Download size={16} /> Export CSV</button>
              <button onClick={exportPDF} className="btn-secondary flex items-center gap-2"><FileText size={16} /> Print / PDF</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
