import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import {
  CalendarDays,
  Armchair,
  ClipboardList,
  CalendarRange,
  Plus,
  Grid3X3,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
} from 'lucide-react';

const statusConfig = {
  confirmed: { label: 'Confirmed', className: 'bg-blue-100 text-blue-700' },
  arrived: { label: 'Arrived', className: 'bg-orange-100 text-orange-700' },
  seated: { label: 'Seated', className: 'bg-green-100 text-green-700' },
  completed: { label: 'Completed', className: 'bg-slate-100 text-slate-600' },
  'no-show': { label: 'No Show', className: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-500' },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  const data = useMemo(() => {
    const todayReservations = db.getReservationsByDate(today);
    const customers = db.getCustomers();
    const tables = db.getTables();
    const waitlist = db.getWaitlist();
    const allReservations = db.getReservations();

    // Build customer lookup
    const customerMap = {};
    customers.forEach((c) => {
      customerMap[c.id] = `${c.firstName} ${c.lastName}`;
    });

    // Build table lookup
    const tableMap = {};
    tables.forEach((t) => {
      tableMap[t.id] = `Table ${t.number}`;
    });

    // Available tables: total tables minus those assigned to active reservations today
    const activeToday = todayReservations.filter(
      (r) => r.status !== 'cancelled' && r.status !== 'no-show' && r.status !== 'completed'
    );
    const occupiedTableIds = new Set(activeToday.map((r) => r.tableId));
    const availableTablesCount = tables.filter((t) => !occupiedTableIds.has(t.id)).length;

    // Upcoming: next 7 days (excluding today)
    const upcoming = [];
    for (let d = 1; d <= 7; d++) {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + d);
      const dateStr = futureDate.toISOString().split('T')[0];
      const dayReservations = allReservations.filter(
        (r) => r.date === dateStr && r.status !== 'cancelled'
      );
      upcoming.push(...dayReservations);
    }

    // Sort today's reservations by time
    const sortedToday = [...todayReservations].sort((a, b) => a.time.localeCompare(b.time));

    return {
      todayReservations: sortedToday,
      todayCount: todayReservations.filter((r) => r.status !== 'cancelled').length,
      availableTablesCount,
      waitlistCount: waitlist.filter((w) => w.status === 'waiting').length,
      upcomingCount: upcoming.length,
      customerMap,
      tableMap,
    };
  }, [today]);

  const statusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <Clock className="w-3.5 h-3.5" />;
      case 'arrived':
        return <AlertCircle className="w-3.5 h-3.5" />;
      case 'seated':
        return <CheckCircle2 className="w-3.5 h-3.5" />;
      case 'completed':
        return <CheckCircle2 className="w-3.5 h-3.5" />;
      case 'no-show':
        return <XCircle className="w-3.5 h-3.5" />;
      case 'cancelled':
        return <XCircle className="w-3.5 h-3.5" />;
      default:
        return null;
    }
  };

  const summaryCards = [
    {
      label: "Today's Reservations",
      count: data.todayCount,
      icon: CalendarDays,
      color: 'bg-blue-50 text-blue-600',
      iconBg: 'bg-blue-100',
    },
    {
      label: 'Available Tables',
      count: data.availableTablesCount,
      icon: Armchair,
      color: 'bg-green-50 text-green-600',
      iconBg: 'bg-green-100',
    },
    {
      label: 'Waitlist',
      count: data.waitlistCount,
      icon: ClipboardList,
      color: 'bg-orange-50 text-orange-600',
      iconBg: 'bg-orange-100',
    },
    {
      label: 'Upcoming (7 days)',
      count: data.upcomingCount,
      icon: CalendarRange,
      color: 'bg-purple-50 text-purple-600',
      iconBg: 'bg-purple-100',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      <Header title="Dashboard" />

      <main className="flex-1 p-6 overflow-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm"
              >
                <div className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${card.color.split(' ')[1]}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{card.count}</p>
                  <p className="text-sm text-slate-500">{card.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => navigate('/reservations')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Reservation
          </button>
          <button
            onClick={() => navigate('/floor-plan')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg border border-slate-300 transition-colors shadow-sm"
          >
            <Grid3X3 className="w-4 h-4" />
            View Floor Plan
          </button>
        </div>

        {/* Today's Reservations Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Today's Reservations</h2>
            <span className="text-sm text-slate-500">{today}</span>
          </div>

          {data.todayReservations.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <CalendarDays className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No reservations for today.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                      Time
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                      Customer
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                      Party Size
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                      Table
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                      Status
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.todayReservations.map((res) => {
                    const config = statusConfig[res.status] || {
                      label: res.status,
                      className: 'bg-slate-100 text-slate-600',
                    };
                    return (
                      <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-3.5 text-sm font-medium text-slate-800">{res.time}</td>
                        <td className="px-6 py-3.5 text-sm text-slate-700">
                          {data.customerMap[res.customerId] || 'Unknown'}
                        </td>
                        <td className="px-6 py-3.5 text-sm text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {res.partySize}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-sm text-slate-600">
                          {data.tableMap[res.tableId] || 'Unassigned'}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${config.className}`}
                          >
                            {statusIcon(res.status)}
                            {config.label}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <button
                            onClick={() => navigate('/reservations')}
                            className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
