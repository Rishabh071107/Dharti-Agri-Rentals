import { createContext, useContext, useEffect, useState } from 'react';
import { getStoredToken, setStoredToken } from '../services/apiClient';
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await getMeRequest();
        if (active) {
          setUser(res.data?.user || null);
        }
      } catch {
        setStoredToken(null);
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const res = await loginRequest(credentials);
    const { token, user: loggedInUser } = res.data;
    setStoredToken(token);
    setUser(loggedInUser);
    return loggedInUser;
  }

  async function register(payload) {
    const res = await registerRequest(payload);
    const { token, user: createdUser } = res.data;
    setStoredToken(token);
    setUser(createdUser);
    return createdUser;
  }

  async function logout() {
    try {
      if (getStoredToken()) {
        await logoutRequest();
      }
    } catch {
      // Stateless JWT: proceed with client-side token removal even if server call fails
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
