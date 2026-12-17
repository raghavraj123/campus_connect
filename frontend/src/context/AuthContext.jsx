import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.getCurrentUser();
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await api.login(credentials);
    setUser(data.user);
    return data;
  };

  const signup = async (payload) => {
    const data = await api.register(payload);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  const toggleSavedEvent = async (eventId) => {
    if (!user) return false;
    const isCurrentlySaved = (user.savedEvents || []).some(
      (id) => String(id) === String(eventId)
    );
    const data = isCurrentlySaved
      ? await api.removeSavedEvent(eventId)
      : await api.saveEvent(eventId);
    setUser((prev) => (prev ? { ...prev, savedEvents: data.savedEvents } : prev));
    return !isCurrentlySaved;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        signup,
        logout,
        refreshUser,
        updateUserState,
        toggleSavedEvent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

