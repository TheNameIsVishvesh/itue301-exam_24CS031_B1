import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('sp_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('sp_token') || '');
  const [role, setRole] = useState(() => localStorage.getItem('sp_role') || '');

  const login = (customerData, jwtToken) => {
    const userRole = customerData?.role || 'customer';
    setCustomer(customerData);
    setToken(jwtToken);
    setRole(userRole);
    localStorage.setItem('sp_customer', JSON.stringify(customerData));
    localStorage.setItem('sp_token', jwtToken);
    localStorage.setItem('sp_role', userRole);
  };

  const logout = () => {
    setCustomer(null);
    setToken('');
    setRole('');
    localStorage.removeItem('sp_customer');
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_role');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
