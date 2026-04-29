// localStorage-based data store for the reservation system
const STORE_KEY = 'restaurant_reservation_system_v2';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function generateRefNumber() {
  return 'RES-' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

function getStore() {
  const data = localStorage.getItem(STORE_KEY);
  if (data) return JSON.parse(data);
  const initial = getInitialData();
  localStorage.setItem(STORE_KEY, JSON.stringify(initial));
  return initial;
}

function saveStore(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

function getInitialData() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  return {
    restaurantProfile: {
      name: "Gusteau's Bistro",
      address: '123 Main Street, Suite 100',
      city: 'Baton Rouge',
      state: 'LA',
      zip: '70801',
      phone: '(225) 555-0100',
      email: 'info@gusteausbistro.com',
      website: 'www.gusteausbistro.com',
      description: 'Fine French dining in the heart of Baton Rouge.',
    },
    operatingHours: {
      monday: { open: '11:00', close: '22:00', closed: false },
      tuesday: { open: '11:00', close: '22:00', closed: false },
      wednesday: { open: '11:00', close: '22:00', closed: false },
      thursday: { open: '11:00', close: '23:00', closed: false },
      friday: { open: '11:00', close: '23:30', closed: false },
      saturday: { open: '10:00', close: '23:30', closed: false },
      sunday: { open: '10:00', close: '21:00', closed: false },
    },
    settings: {
      timeSlotInterval: 30,
      minPartySize: 1,
      maxPartySize: 12,
      advanceBookingDays: 30,
      gracePeriodMinutes: 15,
      averageDiningMinutes: 90,
    },
    users: [
      { id: 'u1', name: 'Alex Manager', username: 'admin', password: 'admin123', role: 'manager', active: true, createdAt: '2025-01-01' },
      { id: 'u2', name: 'Jordan Staff', username: 'staff', password: 'staff123', role: 'staff', active: true, createdAt: '2025-01-15' },
      { id: 'u3', name: 'Sam Host', username: 'sam', password: 'sam123', role: 'staff', active: true, createdAt: '2025-02-01' },
      { id: 'u4', name: 'Taylor Former', username: 'taylor', password: 'taylor123', role: 'staff', active: false, createdAt: '2025-01-10' },
    ],
    customers: [
      { id: 'c1', firstName: 'John', lastName: 'Smith', phone: '(225) 555-0101', email: 'john.smith@email.com', notes: 'Prefers window seating', createdAt: '2025-06-01' },
      { id: 'c2', firstName: 'Emily', lastName: 'Johnson', phone: '(225) 555-0102', email: 'emily.j@email.com', notes: 'Peanut allergy', createdAt: '2025-06-05' },
      { id: 'c3', firstName: 'Michael', lastName: 'Williams', phone: '(225) 555-0103', email: 'mwilliams@email.com', notes: '', createdAt: '2025-06-10' },
      { id: 'c4', firstName: 'Sarah', lastName: 'Brown', phone: '(225) 555-0104', email: 'sarah.b@email.com', notes: 'VIP - regular customer', createdAt: '2025-05-20' },
      { id: 'c5', firstName: 'David', lastName: 'Garcia', phone: '(225) 555-0105', email: 'dgarcia@email.com', notes: 'Wheelchair accessible seating needed', createdAt: '2025-07-01' },
      { id: 'c6', firstName: 'Lisa', lastName: 'Martinez', phone: '(225) 555-0106', email: 'lisa.m@email.com', notes: '', createdAt: '2025-07-15' },
      { id: 'c7', firstName: 'Robert', lastName: 'Davis', phone: '(225) 555-0107', email: 'rdavis@email.com', notes: 'Celebrating anniversary', createdAt: '2025-08-01' },
      { id: 'c8', firstName: 'Jennifer', lastName: 'Wilson', phone: '(225) 555-0108', email: 'jwilson@email.com', notes: '', createdAt: '2025-08-10' },
    ],
    tables: [
      { id: 't1', number: 1, capacity: 2, type: 'standard', x: 80, y: 80, status: 'available' },
      { id: 't2', number: 2, capacity: 2, type: 'standard', x: 200, y: 80, status: 'available' },
      { id: 't3', number: 3, capacity: 4, type: 'standard', x: 320, y: 80, status: 'available' },
      { id: 't4', number: 4, capacity: 4, type: 'standard', x: 440, y: 80, status: 'available' },
      { id: 't5', number: 5, capacity: 6, type: 'booth', x: 80, y: 220, status: 'available' },
      { id: 't6', number: 6, capacity: 6, type: 'booth', x: 200, y: 220, status: 'available' },
      { id: 't7', number: 7, capacity: 8, type: 'large', x: 380, y: 220, status: 'available' },
      { id: 't8', number: 8, capacity: 4, type: 'window', x: 80, y: 360, status: 'available' },
      { id: 't9', number: 9, capacity: 4, type: 'window', x: 200, y: 360, status: 'available' },
      { id: 't10', number: 10, capacity: 10, type: 'private', x: 400, y: 360, status: 'available' },
      { id: 't11', number: 11, capacity: 2, type: 'bar', x: 560, y: 80, status: 'available' },
      { id: 't12', number: 12, capacity: 2, type: 'bar', x: 560, y: 200, status: 'available' },
    ],
    reservations: generateSeedReservations(today),
    waitlist: [
      { id: 'w1', customerName: 'Chris Evans', phone: '(225) 555-0201', partySize: 4, addedAt: new Date().toISOString(), estimatedWait: 25, status: 'waiting', notified: false },
      { id: 'w2', customerName: 'Maria Lopez', phone: '(225) 555-0202', partySize: 2, addedAt: new Date(Date.now() - 600000).toISOString(), estimatedWait: 15, status: 'waiting', notified: false },
    ],
    notifications: generateSeedNotifications(today),
  };
}

function generateSeedReservations(today) {
  const reservations = [];
  const statuses = ['confirmed', 'arrived', 'seated', 'completed', 'no-show', 'cancelled'];
  const customerIds = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
  const tableIds = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10'];
  const times = ['11:00', '11:30', '12:00', '12:30', '13:00', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'];

  // Past reservations
  for (let d = -14; d < 0; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() + d);
    const dateStr = date.toISOString().split('T')[0];
    const numRes = 3 + Math.floor(Math.random() * 5);
    for (let i = 0; i < numRes; i++) {
      const status = Math.random() < 0.1 ? 'no-show' : Math.random() < 0.15 ? 'cancelled' : 'completed';
      reservations.push({
        id: generateId(),
        refNumber: generateRefNumber(),
        customerId: customerIds[Math.floor(Math.random() * customerIds.length)],
        date: dateStr,
        time: times[Math.floor(Math.random() * times.length)],
        partySize: 1 + Math.floor(Math.random() * 7),
        tableId: tableIds[Math.floor(Math.random() * tableIds.length)],
        status,
        specialRequests: '',
        createdAt: new Date(date.getTime() - 86400000 * 3).toISOString(),
      });
    }
  }

  // Today reservations
  const todayTimes = ['11:00', '11:30', '12:00', '13:00', '17:00', '18:00', '18:30', '19:00', '19:30', '20:00'];
  const todayStatuses = ['confirmed', 'confirmed', 'arrived', 'seated', 'confirmed', 'confirmed', 'confirmed', 'confirmed', 'confirmed', 'confirmed'];
  for (let i = 0; i < todayTimes.length; i++) {
    reservations.push({
      id: 'res-today-' + i,
      refNumber: generateRefNumber(),
      customerId: customerIds[i % customerIds.length],
      date: today,
      time: todayTimes[i],
      partySize: 1 + Math.floor(Math.random() * 5),
      tableId: tableIds[i % tableIds.length],
      status: todayStatuses[i],
      specialRequests: i === 0 ? 'Birthday celebration' : i === 3 ? 'High chair needed' : '',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    });
  }

  // Future reservations
  for (let d = 1; d <= 14; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() + d);
    const dateStr = date.toISOString().split('T')[0];
    const numRes = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < numRes; i++) {
      reservations.push({
        id: generateId(),
        refNumber: generateRefNumber(),
        customerId: customerIds[Math.floor(Math.random() * customerIds.length)],
        date: dateStr,
        time: times[Math.floor(Math.random() * times.length)],
        partySize: 1 + Math.floor(Math.random() * 7),
        tableId: tableIds[Math.floor(Math.random() * tableIds.length)],
        status: 'confirmed',
        specialRequests: '',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      });
    }
  }

  return reservations;
}

function generateSeedNotifications(today) {
  return [
    { id: 'n1', type: 'confirmation', reservationId: 'res-today-0', message: 'Reservation confirmed for John Smith - Party of 3 at 11:00 AM', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), read: true },
    { id: 'n2', type: 'reminder', reservationId: 'res-today-0', message: '24-hour reminder sent to John Smith for reservation at 11:00 AM', timestamp: new Date(Date.now() - 86400000).toISOString(), read: true },
    { id: 'n3', type: 'reminder', reservationId: 'res-today-0', message: '2-hour reminder sent to John Smith for reservation at 11:00 AM', timestamp: new Date(Date.now() - 7200000).toISOString(), read: false },
    { id: 'n4', type: 'confirmation', reservationId: 'res-today-4', message: 'Reservation confirmed for David Garcia - Party of 2 at 5:00 PM', timestamp: new Date(Date.now() - 86400000).toISOString(), read: true },
    { id: 'n5', type: 'cancellation', reservationId: null, message: 'Reservation cancelled for Lisa Martinez - Party of 4 on ' + today, timestamp: new Date(Date.now() - 3600000).toISOString(), read: false },
    { id: 'n6', type: 'modification', reservationId: 'res-today-5', message: 'Reservation modified for Emily Johnson - Time changed to 6:00 PM', timestamp: new Date(Date.now() - 1800000).toISOString(), read: false },
    { id: 'n7', type: 'waitlist', reservationId: null, message: 'Chris Evans added to waitlist - Party of 4', timestamp: new Date().toISOString(), read: false },
  ];
}

// Data access functions
export const db = {
  // Restaurant Profile
  getProfile: () => getStore().restaurantProfile,
  updateProfile: (profile) => {
    const store = getStore();
    store.restaurantProfile = { ...store.restaurantProfile, ...profile };
    saveStore(store);
    return store.restaurantProfile;
  },

  // Operating Hours
  getHours: () => getStore().operatingHours,
  updateHours: (hours) => {
    const store = getStore();
    store.operatingHours = hours;
    saveStore(store);
    return store.operatingHours;
  },

  // Settings
  getSettings: () => getStore().settings,
  updateSettings: (settings) => {
    const store = getStore();
    store.settings = { ...store.settings, ...settings };
    saveStore(store);
    return store.settings;
  },

  // Users
  getUsers: () => getStore().users,
  getUser: (id) => getStore().users.find(u => u.id === id),
  getUserByUsername: (username) => getStore().users.find(u => u.username === username),
  createUser: (user) => {
    const store = getStore();
    const newUser = { ...user, id: generateId(), createdAt: new Date().toISOString() };
    store.users.push(newUser);
    saveStore(store);
    return newUser;
  },
  updateUser: (id, updates) => {
    const store = getStore();
    const idx = store.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    store.users[idx] = { ...store.users[idx], ...updates };
    saveStore(store);
    return store.users[idx];
  },

  // Customers
  getCustomers: () => getStore().customers,
  getCustomer: (id) => getStore().customers.find(c => c.id === id),
  createCustomer: (customer) => {
    const store = getStore();
    const newCustomer = { ...customer, id: generateId(), createdAt: new Date().toISOString() };
    store.customers.push(newCustomer);
    saveStore(store);
    return newCustomer;
  },
  updateCustomer: (id, updates) => {
    const store = getStore();
    const idx = store.customers.findIndex(c => c.id === id);
    if (idx === -1) return null;
    store.customers[idx] = { ...store.customers[idx], ...updates };
    saveStore(store);
    return store.customers[idx];
  },
  deleteCustomer: (id) => {
    const store = getStore();
    store.customers = store.customers.filter(c => c.id !== id);
    saveStore(store);
  },

  // Tables
  getTables: () => getStore().tables,
  getTable: (id) => getStore().tables.find(t => t.id === id),
  createTable: (table) => {
    const store = getStore();
    const newTable = { ...table, id: generateId() };
    store.tables.push(newTable);
    saveStore(store);
    return newTable;
  },
  updateTable: (id, updates) => {
    const store = getStore();
    const idx = store.tables.findIndex(t => t.id === id);
    if (idx === -1) return null;
    store.tables[idx] = { ...store.tables[idx], ...updates };
    saveStore(store);
    return store.tables[idx];
  },
  deleteTable: (id) => {
    const store = getStore();
    store.tables = store.tables.filter(t => t.id !== id);
    saveStore(store);
  },
  saveTables: (tables) => {
    const store = getStore();
    store.tables = tables;
    saveStore(store);
  },

  // Reservations
  getReservations: () => getStore().reservations,
  getReservation: (id) => getStore().reservations.find(r => r.id === id),
  getReservationsByDate: (date) => getStore().reservations.filter(r => r.date === date),
  getReservationsByCustomer: (customerId) => getStore().reservations.filter(r => r.customerId === customerId),
  createReservation: (reservation) => {
    const store = getStore();
    const newRes = {
      ...reservation,
      id: generateId(),
      refNumber: generateRefNumber(),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    store.reservations.push(newRes);
    // Also create a confirmation notification
    store.notifications.unshift({
      id: generateId(),
      type: 'confirmation',
      reservationId: newRes.id,
      message: `Reservation confirmed - ${newRes.refNumber} - Party of ${newRes.partySize} at ${newRes.time}`,
      timestamp: new Date().toISOString(),
      read: false,
    });
    saveStore(store);
    return newRes;
  },
  updateReservation: (id, updates) => {
    const store = getStore();
    const idx = store.reservations.findIndex(r => r.id === id);
    if (idx === -1) return null;
    store.reservations[idx] = { ...store.reservations[idx], ...updates };
    if (updates.status === 'cancelled') {
      store.notifications.unshift({
        id: generateId(),
        type: 'cancellation',
        reservationId: id,
        message: `Reservation ${store.reservations[idx].refNumber} has been cancelled`,
        timestamp: new Date().toISOString(),
        read: false,
      });
    } else if (!updates.status) {
      store.notifications.unshift({
        id: generateId(),
        type: 'modification',
        reservationId: id,
        message: `Reservation ${store.reservations[idx].refNumber} has been modified`,
        timestamp: new Date().toISOString(),
        read: false,
      });
    }
    saveStore(store);
    return store.reservations[idx];
  },

  // Check table availability
  getAvailableTables: (date, time, partySize, excludeReservationId = null) => {
    const store = getStore();
    const settings = store.settings;
    const reservations = store.reservations.filter(r =>
      r.date === date &&
      r.status !== 'cancelled' &&
      r.status !== 'no-show' &&
      r.status !== 'completed' &&
      r.id !== excludeReservationId
    );
    // Check which tables are free at the requested time
    const bookedTableIds = new Set();
    const requestedMinutes = timeToMinutes(time);
    reservations.forEach(r => {
      const resMinutes = timeToMinutes(r.time);
      if (Math.abs(requestedMinutes - resMinutes) < settings.averageDiningMinutes) {
        bookedTableIds.add(r.tableId);
      }
    });
    return store.tables.filter(t =>
      t.capacity >= partySize &&
      t.status !== 'unavailable' &&
      !bookedTableIds.has(t.id)
    );
  },

  // Waitlist
  getWaitlist: () => getStore().waitlist.filter(w => w.status !== 'removed'),
  addToWaitlist: (entry) => {
    const store = getStore();
    const newEntry = {
      ...entry,
      id: generateId(),
      addedAt: new Date().toISOString(),
      status: 'waiting',
      notified: false,
    };
    // Calculate estimated wait
    const waitingCount = store.waitlist.filter(w => w.status === 'waiting').length;
    newEntry.estimatedWait = (waitingCount + 1) * 15;
    store.waitlist.push(newEntry);
    store.notifications.unshift({
      id: generateId(),
      type: 'waitlist',
      reservationId: null,
      message: `${newEntry.customerName} added to waitlist - Party of ${newEntry.partySize}`,
      timestamp: new Date().toISOString(),
      read: false,
    });
    saveStore(store);
    return newEntry;
  },
  updateWaitlistEntry: (id, updates) => {
    const store = getStore();
    const idx = store.waitlist.findIndex(w => w.id === id);
    if (idx === -1) return null;
    store.waitlist[idx] = { ...store.waitlist[idx], ...updates };
    saveStore(store);
    return store.waitlist[idx];
  },
  removeFromWaitlist: (id) => {
    const store = getStore();
    const idx = store.waitlist.findIndex(w => w.id === id);
    if (idx === -1) return;
    store.waitlist[idx].status = 'removed';
    saveStore(store);
    // Recalculate wait times
    const waiting = store.waitlist.filter(w => w.status === 'waiting');
    waiting.forEach((w, i) => {
      w.estimatedWait = (i + 1) * 15;
    });
    saveStore(store);
  },

  // Notifications
  getNotifications: () => getStore().notifications,
  markNotificationRead: (id) => {
    const store = getStore();
    const idx = store.notifications.findIndex(n => n.id === id);
    if (idx !== -1) store.notifications[idx].read = true;
    saveStore(store);
  },
  markAllNotificationsRead: () => {
    const store = getStore();
    store.notifications.forEach(n => n.read = true);
    saveStore(store);
  },
  getUnreadCount: () => getStore().notifications.filter(n => !n.read).length,

  // Reports helper
  getReservationStats: (startDate, endDate) => {
    const store = getStore();
    const reservations = store.reservations.filter(r => r.date >= startDate && r.date <= endDate);
    const total = reservations.length;
    const completed = reservations.filter(r => r.status === 'completed' || r.status === 'seated').length;
    const cancelled = reservations.filter(r => r.status === 'cancelled').length;
    const noShows = reservations.filter(r => r.status === 'no-show').length;
    const confirmed = reservations.filter(r => r.status === 'confirmed').length;
    const avgPartySize = total > 0 ? reservations.reduce((s, r) => s + r.partySize, 0) / total : 0;

    // Unique customers
    const customerIds = new Set(reservations.map(r => r.customerId));
    const allPriorReservations = store.reservations.filter(r => r.date < startDate);
    const priorCustomerIds = new Set(allPriorReservations.map(r => r.customerId));
    let newCustomers = 0;
    let returningCustomers = 0;
    customerIds.forEach(cid => {
      if (priorCustomerIds.has(cid)) returningCustomers++;
      else newCustomers++;
    });

    // Daily breakdown
    const dailyData = {};
    reservations.forEach(r => {
      if (!dailyData[r.date]) dailyData[r.date] = { date: r.date, total: 0, completed: 0, cancelled: 0, noShow: 0, guests: 0 };
      dailyData[r.date].total++;
      dailyData[r.date].guests += r.partySize;
      if (r.status === 'completed' || r.status === 'seated') dailyData[r.date].completed++;
      if (r.status === 'cancelled') dailyData[r.date].cancelled++;
      if (r.status === 'no-show') dailyData[r.date].noShow++;
    });

    return {
      total,
      completed,
      cancelled,
      noShows,
      confirmed,
      avgPartySize: Math.round(avgPartySize * 10) / 10,
      newCustomers,
      returningCustomers,
      dailyData: Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date)),
      totalGuests: reservations.reduce((s, r) => s + r.partySize, 0),
    };
  },

  // Reset all data
  resetData: () => {
    localStorage.removeItem(STORE_KEY);
    return getStore();
  },
};

function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export { generateId, generateRefNumber };
