import { createContext, useContext, useState } from 'react';
import { demoAccounts, users } from '../data/mock';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Demo only: thay bằng gọi API đăng nhập thật.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const login = (email, password) => {
    const account = demoAccounts.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
    if (!account) return null;
    const profile = users.find((item) => item.id === account.userId);
    const u = { ...profile, email: account.email };
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
    return u;
  };
  const logout = () => { localStorage.removeItem('user'); setUser(null); };
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
