import { createContext, useContext, useState, useCallback } from 'react';
import { db } from '../store/dataStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState('');

  const login = useCallback((username, password) => {
    setError('');
    const foundUser = db.getUserByUsername(username);
    if (!foundUser) {
      setError('Invalid username or password.');
      return false;
    }
    if (!foundUser.active) {
      setError('This account has been deactivated. Contact your manager.');
      return false;
    }
    if (foundUser.password !== password) {
      setError('Invalid username or password.');
      return false;
    }
    const sessionUser = { id: foundUser.id, name: foundUser.name, username: foundUser.username, role: foundUser.role };
    setUser(sessionUser);
    sessionStorage.setItem('currentUser', JSON.stringify(sessionUser));
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('currentUser');
  }, []);

  const isManager = user?.role === 'manager';

  return (
    <AuthContext.Provider value={{ user, login, logout, error, setError, isManager }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
