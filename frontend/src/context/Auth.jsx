import { createContext, useContext, useEffect, useState } from 'react';
import api, { token, message } from '../services/api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!token.get());
  const [error, setError] = useState('');
  useEffect(() => {
    if (token.get()) api.get('/auth/me').then((r) => setUser(r.data)).catch((e) => setError(message(e))).finally(() => setLoading(false));
  }, []);
  const signIn = (data, keep) => { token.clear(); token.set(data.token, keep); setUser(data.user); };
  const logout = () => { token.clear(); setUser(null); };
  if (loading) return <p className="empty">Loading…</p>;
  if (error && !user && token.get()) return <p className="empty">{error} <button onClick={() => location.reload()}>Retry</button></p>;
  return <Ctx.Provider value={{ user, setUser, signIn, logout }}>{children}</Ctx.Provider>;
}
