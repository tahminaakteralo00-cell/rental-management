import { createContext, useCallback, useEffect, useState } from 'react';
import { getMyProfile, loginUser, registerUser } from '../services/authService';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'rentspace_token';

function unwrapResponse(response) {
  let value = response;
  // Supports both { user, token } and { data: { user, token } } API formats.
  while (value && value.data && typeof value.data === 'object' && !Array.isArray(value.data)) {
    value = value.data;
  }
  return value || {};
}

function readUser(response) {
  const data = unwrapResponse(response);
  return data.user || data.profile || data.currentUser || null;
}

function readToken(response) {
  const data = unwrapResponse(response);
  return data.token || data.accessToken || data.jwt || null;
}

export function getUserRole(user) {
  return String(user?.role || user?.accountType || 'tenant').toLowerCase();
}

export function dashboardPathForRole(role) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'owner') return '/dashboard/owner';
  return '/dashboard/tenant';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const response = await getMyProfile();
      const profile = readUser(response) || unwrapResponse(response);
      if (!profile || !(profile._id || profile.id || profile.email)) {
        throw new Error('Could not read the logged-in user profile.');
      }
      setUser(profile);
      return profile;
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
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
    const response = await loginUser({
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    });

    const token = readToken(response);
    if (!token) {
      throw new Error('Login response did not contain an authentication token. Check the backend login response.');
    }

    localStorage.setItem(TOKEN_KEY, token);

    let profile = readUser(response);
    if (!profile) {
      try {
        const profileResponse = await getMyProfile();
        profile = readUser(profileResponse) || unwrapResponse(profileResponse);
      } catch (error) {
        localStorage.removeItem(TOKEN_KEY);
        throw error;
      }
    }

    if (!profile) {
      localStorage.removeItem(TOKEN_KEY);
      throw new Error('Login succeeded, but the user profile was not returned by the backend.');
    }

    setUser(profile);
    return profile;
  };

  const register = async (payload) => {
    // Public registration allows tenant/owner only; backend rejects admin.
    return registerUser({
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      phone: payload.phone?.trim() || '',
      role: payload.role === 'owner' ? 'owner' : 'tenant',
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
