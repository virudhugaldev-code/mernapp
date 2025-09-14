// AuthProvider.jsx
import {jwtDecode} from 'jwt-decode';
import React, { createContext, useState, useEffect, useRef } from 'react';
import { AuthContext } from './AuthContext';
import axios from 'axios'; // We'll use axios for interceptors
import { useNavigate } from 'react-router-dom';


// Create an instance for our protected API calls
const axiosInstance = axios.create({
   baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true // crucial for sending cookies
});

// Axios Interceptor to handle expired access tokens
axiosInstance.interceptors.request.use(
  async (config) => {
    const accessToken = sessionStorage.getItem('accessToken');
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    // Check if the error is due to an expired access token
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
       const res = await axiosInstance.post('/admin/refresh');        const { accessToken } = res.data;
        sessionStorage.setItem('accessToken', accessToken);
        // Retry the original request with the new token
        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // If refresh fails, log out the user
        window.location.href = '/admin/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

function AuthProvider({ children }) {
  const [userAuth, setUserAuth] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    const accessToken = sessionStorage.getItem('accessToken');
    if (accessToken) {
      try {
        const decoded = jwtDecode(accessToken);
        if(decoded.exp*1000 < Date.now()){
          sessionStorage.removeItem('accessToken');
          setUserAuth(null);
        }
        else{
        setUserAuth(decoded);
        }
      } catch (err) {
        console.error('Invalid token:', err);
        sessionStorage.removeItem('accessToken');
        setUserAuth(null);
      }
    }
    setLoadingAuth(false);
  }, []);

  const login = (accessToken) => {
    sessionStorage.setItem('accessToken', accessToken);
    try {
      const decoded = jwtDecode(accessToken);
      setUserAuth(decoded);
    } catch (err) {
      console.error('Invalid token:', err);
    }
  };

  const logout = async(path="/auth") => {
    sessionStorage.removeItem('accessToken');
    setUserAuth(null);
       try {
      await axiosInstance.post('/user/logout'); // Use the axiosInstance
    } catch (error) {
      console.error("Logout failed:", error);
    }
    navigate(path, { replace: true }); // Redirect to login page
    // In a real app, you would also call a logout endpoint to revoke the refresh token
    // await axiosInstance.post('/admin/logout');
  };

  const isAuthed = !!userAuth;

  return (
    <AuthContext.Provider value={{ userAuth, setUserAuth, loadingAuth, login, logout, isAuthed, axiosInstance }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;