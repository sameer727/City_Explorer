import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const TOKEN_KEY = 'token';

function parseJwtPayload(token) {
  if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
    return null;
  }
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored && !parseJwtPayload(stored)) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return stored;
  });

  const login = useCallback((newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  const { isLoggedIn, isAdmin, user } = useMemo(() => {
    const payload = parseJwtPayload(token);
    if (!payload) {
      return { isLoggedIn: false, isAdmin: false, user: null };
    }
    const adminFlag = payload.isAdmin === true;
    return {
      isLoggedIn: true,
      isAdmin: adminFlag,
      user: {
        id: payload.id,
        name: payload.name || 'Explorer',
        email: payload.email || '',
        isAdmin: adminFlag
      }
    };
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, isLoggedIn, isAdmin, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
