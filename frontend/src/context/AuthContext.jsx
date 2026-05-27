import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      setIsAuthenticated(true);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const login = async (username, password) => {
    try {
        const res = await axios.post('http://localhost:3000/api/auth/login', { username, password });
        setToken(res.data.token);
        return true;
    } catch(err) {
        console.error(err);
        return false;
    }
  };

  const register = async (username, password) => {
    try {
        await axios.post('http://localhost:3000/api/auth/register', { username, password });
        return true;
    } catch(err) {
        console.error(err);
        return false;
    }
  };

  const logout = () => {
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, register, logout, token }}>
      {children}
    </AuthContext.Provider>
  );
};