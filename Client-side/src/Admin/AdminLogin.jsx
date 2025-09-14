// AdminLogin.jsx
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import { jwtDecode } from 'jwt-decode';
import '../Styles/adminlogin.css';

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const { login } = useContext(AuthContext); // Use the new login function

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Important to send cookies
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setMessage(data.message);
        login(data.accessToken); // Use the login function to store the token and update context
        navigate('/admin/dashboard');
      } else {
        setSuccess(false);
        setMessage(data.message || 'Login failed');
      }
    } catch (err) {
      setSuccess(false);
      setMessage('Server error');
      console.error(err);
    }
  };

  return (
    <div className="admin-login-container">
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>Login</h2>
        <input
          className="admin-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="admin-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button className="admin-login-button" type="submit">Login</button>
        <div
          className="admin-login-message"
          style={{ color: success ? 'green' : 'red' }}
        >
          {message}
        </div>
      </form>
    </div>
  );
}

export default AdminLogin;