import { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

const API_URL = API_BASE_URL;
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cc_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('cc_token');
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const fetchWithColdStartRetry = async (url, options, attempt = 0) => {
    try {
      const res = await fetch(url, options);
      if ((res.status === 502 || res.status === 503) && attempt < 1) {
        await new Promise((r) => setTimeout(r, 2500));
        return fetchWithColdStartRetry(url, options, attempt + 1);
      }
      return res;
    } catch (err) {
      if (attempt < 1) {
        await new Promise((r) => setTimeout(r, 2500));
        return fetchWithColdStartRetry(url, options, attempt + 1);
      }
      throw new Error('Waking up HBTU Arena server—please wait 15 seconds and try again.');
    }
  };

  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const res = await fetchWithColdStartRetry(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    const data = await res.json();
    if (res.status === 403 && data.requiresVerification) {
      return { requiresVerification: true, email: data.email || cleanEmail };
    }
    if (!res.ok) throw new Error(data.error || 'Invalid email or password');
    localStorage.setItem('cc_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (payload) => {
    const cleanPayload = {
      ...payload,
      email: payload.email.trim().toLowerCase(),
      username: payload.username.trim(),
      name: payload.name.trim(),
      collegeRollNo: payload.collegeRollNo?.trim() || '',
    };
    const res = await fetchWithColdStartRetry(`${API_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanPayload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Signup failed');
    if (data.requiresVerification) {
      return { requiresVerification: true, email: data.email || cleanPayload.email };
    }
    localStorage.setItem('cc_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const verifyOtp = async (email, otp) => {
    const res = await fetchWithColdStartRetry(`${API_URL}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid OTP code');
    localStorage.setItem('cc_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const resendOtp = async (email) => {
    const res = await fetchWithColdStartRetry(`${API_URL}/api/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to resend OTP');
    return data;
  };

  const refreshUser = async () => {
    if (!token) return;
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    }
  };

  const logout = () => {
    localStorage.removeItem('cc_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, verifyOtp, resendOtp, logout, refreshUser, API_URL }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
