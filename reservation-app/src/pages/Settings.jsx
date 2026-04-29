import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../store/dataStore';
import Header from '../components/Header';
import { Building2, Clock, SlidersHorizontal, Users, Save, Plus, Edit, ShieldAlert, UserCheck, UserX, Eye, EyeOff } from 'lucide-react';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS = { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday' };

export default function Settings() {
  const { user, isManager } = useAuth();
  const [tab, setTab] = useState('profile');
  const [message, setMessage] = useState('');

  if (!isManager) {
    return (
      <div>
        <Header title="Settings" />
        <div className="p-6"><div className="card text-center py-12">
          <ShieldAlert size={48} className="mx-auto text-red-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
          <p className="text-gray-500 mt-2">Settings are only available to restaurant managers.</p>
        </div></div>
      </div>
    );
  }

  const showMessage = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 3000); };

  const tabs = [
    { id: 'profile', label: 'Restaurant Profile', icon: Building2 },
    { id: 'hours', label: 'Operating Hours', icon: Clock },
    { id: 'policies', label: 'Reservation Policies', icon: SlidersHorizontal },
    { id: 'users', label: 'User Management', icon: Users },
  ];

  return (
    <div>
      <Header title="Settings" />
      <div className="p-6">
        {message && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-green-100 text-green-700 font-medium text-sm">{message}</div>
        )}

        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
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

        {tab === 'profile' && <ProfileTab onSave={showMessage} />}
        {tab === 'hours' && <HoursTab onSave={showMessage} />}
        {tab === 'policies' && <PoliciesTab onSave={showMessage} />}
        {tab === 'users' && <UsersTab onSave={showMessage} currentUserId={user.id} />}
      </div>
    </div>
  );
}

function ProfileTab({ onSave }) {
  const [form, setForm] = useState(() => db.getProfile());
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSave = () => { db.updateProfile(form); onSave('Restaurant profile updated successfully!'); };

  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold text-lg mb-4">Restaurant Profile</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
          <input name="name" value={form.name} onChange={handleChange} className="input-field" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <input name="address" value={form.address} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
          <input name="city" value={form.city} onChange={handleChange} className="input-field" />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input name="state" value={form.state} onChange={handleChange} className="input-field" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
            <input name="zip" value={form.zip} onChange={handleChange} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input name="email" value={form.email} onChange={handleChange} className="input-field" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
          <input name="website" value={form.website} onChange={handleChange} className="input-field" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} className="input-field" rows={3} />
        </div>
      </div>
      <button onClick={handleSave} className="btn-primary flex items-center gap-2 mt-6"><Save size={16} /> Save Profile</button>
    </div>
  );
}

function HoursTab({ onSave }) {
  const [hours, setHours] = useState(() => db.getHours());
  const [error, setError] = useState('');

  const handleChange = (day, field, value) => {
    setHours(prev => ({ ...prev, [day]: { ...prev[day], [field]: field === 'closed' ? value : value } }));
    setError('');
  };

  const handleSave = () => {
    for (const day of DAYS) {
      if (!hours[day].closed && hours[day].close <= hours[day].open) {
        setError(`${DAY_LABELS[day]}: Closing time must be after opening time.`);
        return;
      }
    }
    db.updateHours(hours);
    onSave('Operating hours updated successfully!');
  };

  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold text-lg mb-4">Operating Hours</h3>
      {error && <div className="mb-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
      <div className="space-y-3">
        {DAYS.map(day => (
          <div key={day} className="flex items-center gap-4">
            <span className="w-28 text-sm font-medium text-gray-700">{DAY_LABELS[day]}</span>
            <input
              type="time"
              value={hours[day].open}
              onChange={e => handleChange(day, 'open', e.target.value)}
              className="input-field w-32"
              disabled={hours[day].closed}
            />
            <span className="text-gray-400">to</span>
            <input
              type="time"
              value={hours[day].close}
              onChange={e => handleChange(day, 'close', e.target.value)}
              className="input-field w-32"
              disabled={hours[day].closed}
            />
            <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
              <input
                type="checkbox"
                checked={hours[day].closed}
                onChange={e => handleChange(day, 'closed', e.target.checked)}
                className="rounded border-gray-300"
              />
              Closed
            </label>
          </div>
        ))}
      </div>
      <button onClick={handleSave} className="btn-primary flex items-center gap-2 mt-6"><Save size={16} /> Save Hours</button>
    </div>
  );
}

function PoliciesTab({ onSave }) {
  const [settings, setSettings] = useState(() => db.getSettings());
  const handleChange = (field, value) => setSettings(prev => ({ ...prev, [field]: value }));

  const handleSave = () => {
    db.updateSettings(settings);
    onSave('Reservation policies updated successfully!');
  };

  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold text-lg mb-4">Reservation Policies</h3>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot Interval</label>
          <div className="flex gap-4">
            {[15, 30].map(v => (
              <label key={v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="interval" checked={settings.timeSlotInterval === v} onChange={() => handleChange('timeSlotInterval', v)} className="text-primary-600" />
                <span className="text-sm">{v} minutes</span>
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Party Size</label>
            <input type="number" value={settings.minPartySize} onChange={e => handleChange('minPartySize', parseInt(e.target.value) || 1)} className="input-field" min={1} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Maximum Party Size</label>
            <input type="number" value={settings.maxPartySize} onChange={e => handleChange('maxPartySize', parseInt(e.target.value) || 1)} className="input-field" min={1} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Advance Booking Window (days)</label>
          <input type="number" value={settings.advanceBookingDays} onChange={e => handleChange('advanceBookingDays', parseInt(e.target.value) || 1)} className="input-field w-32" min={1} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Late Arrival Grace Period (minutes)</label>
          <input type="number" value={settings.gracePeriodMinutes} onChange={e => handleChange('gracePeriodMinutes', parseInt(e.target.value) || 0)} className="input-field w-32" min={0} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Average Dining Duration (minutes)</label>
          <input type="number" value={settings.averageDiningMinutes} onChange={e => handleChange('averageDiningMinutes', parseInt(e.target.value) || 30)} className="input-field w-32" min={15} />
        </div>
      </div>
      <button onClick={handleSave} className="btn-primary flex items-center gap-2 mt-6"><Save size={16} /> Save Policies</button>
    </div>
  );
}

function UsersTab({ onSave, currentUserId }) {
  const [users, setUsers] = useState(() => db.getUsers());
  const [editingUser, setEditingUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'staff' });
  const [error, setError] = useState('');
  const [showPasswords, setShowPasswords] = useState({});

  const refreshUsers = () => setUsers(db.getUsers());

  const handleAdd = () => {
    setEditingUser(null);
    setForm({ name: '', username: '', password: '', role: 'staff' });
    setShowForm(true);
    setError('');
  };

  const handleEdit = (u) => {
    setEditingUser(u);
    setForm({ name: u.name, username: u.username, password: '', role: u.role });
    setShowForm(true);
    setError('');
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.username.trim()) { setError('Name and username are required.'); return; }
    if (!editingUser && !form.password.trim()) { setError('Password is required for new accounts.'); return; }

    const existing = users.find(u => u.username === form.username && u.id !== editingUser?.id);
    if (existing) { setError('Username already exists.'); return; }

    if (editingUser) {
      const updates = { name: form.name, username: form.username, role: form.role };
      if (form.password.trim()) updates.password = form.password;
      db.updateUser(editingUser.id, updates);
      onSave('User updated successfully!');
    } else {
      db.createUser(form);
      onSave('User created successfully!');
    }
    refreshUsers();
    setShowForm(false);
    setError('');
  };

  const handleToggleActive = (u) => {
    if (u.id === currentUserId) return;
    db.updateUser(u.id, { active: !u.active });
    refreshUsers();
    onSave(`User ${u.active ? 'deactivated' : 'activated'} successfully!`);
  };

  const toggleShowPassword = (id) => {
    setShowPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">User Management</h3>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add User</button>
      </div>

      {showForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
          <h4 className="font-medium mb-3">{editingUser ? 'Edit User' : 'New User'}</h4>
          {error && <div className="mb-3 px-3 py-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password {editingUser && '(leave blank to keep)'}</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="select-field">
                <option value="staff">Restaurant Staff</option>
                <option value="manager">Restaurant Manager</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSave} className="btn-primary flex items-center gap-2"><Save size={16} /> Save</button>
            <button onClick={() => { setShowForm(false); setError(''); }} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="table-header">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Password</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                <td className="px-4 py-3 text-gray-600">{u.username}</td>
                <td className="px-4 py-3 text-gray-600">
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-sm">{showPasswords[u.id] ? u.password : '••••••'}</span>
                    <button onClick={() => toggleShowPassword(u.id)} className="text-gray-400 hover:text-gray-600 p-1">
                      {showPasswords[u.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={u.role === 'manager' ? 'badge-purple' : 'badge-blue'}>{u.role === 'manager' ? 'Manager' : 'Staff'}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={u.active ? 'badge-green' : 'badge-red'}>{u.active ? 'Active' : 'Inactive'}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(u)} className="text-primary-600 hover:text-primary-800 text-sm font-medium flex items-center gap-1">
                      <Edit size={14} /> Edit
                    </button>
                    {u.id !== currentUserId && (
                      <button
                        onClick={() => handleToggleActive(u)}
                        className={`text-sm font-medium flex items-center gap-1 ${u.active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'}`}
                      >
                        {u.active ? <><UserX size={14} /> Deactivate</> : <><UserCheck size={14} /> Activate</>}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
