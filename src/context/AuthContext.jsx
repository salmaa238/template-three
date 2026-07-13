import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/hooks.js';
import {
  clearCustomerToken,
  getCustomerToken,
  setCustomerToken,
} from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  // On mount: if we have a token, fetch /me. If that fails (expired token), wipe it.
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      const token = getCustomerToken();
      if (!token) {
        setBootstrapping(false);
        return;
      }
      try {
        const res = await api.me();
        if (!cancelled) setCustomer(res?.data ?? null);
      } catch (_) {
        clearCustomerToken();
      } finally {
        if (!cancelled) setBootstrapping(false);
      }
    }
    boot();
    return () => { cancelled = true; };
  }, []);

  const applyAuth = useCallback((token, customerPayload) => {
    if (token) setCustomerToken(token);
    if (customerPayload) setCustomer(customerPayload);
  }, []);

  const login = useCallback(async (body) => {
    const res = await api.login(body);
    applyAuth(res?.data?.token, res?.data?.customer);
    return res?.data;
  }, [applyAuth]);

  const register = useCallback(async (body) => {
    const res = await api.register(body);
    applyAuth(res?.data?.token, res?.data?.customer);
    return res?.data;
  }, [applyAuth]);

  const verifyOtp = useCallback(async (body) => {
    const res = await api.otpVerify(body);
    applyAuth(res?.data?.token, res?.data?.customer);
    return res?.data;
  }, [applyAuth]);

  const logout = useCallback(async () => {
    try { await api.logout(); } catch (_) { /* ignore */ }
    clearCustomerToken();
    setCustomer(null);
  }, []);

  const updateMe = useCallback(async (body) => {
    const res = await api.updateMe(body);
    setCustomer(res?.data ?? null);
    return res?.data;
  }, []);

  const isAuthenticated = !!customer;

  return (
    <AuthContext.Provider
      value={{
        customer,
        isAuthenticated,
        bootstrapping,
        login,
        register,
        verifyOtp,
        logout,
        updateMe,
        setCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
