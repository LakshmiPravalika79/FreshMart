import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import CustomerView from './CustomerView';
import AdminDashboard from './AdminDashboard';
import Auth from './Auth';
import Footer from './Footer';
import { jwtDecode } from 'jwt-decode';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser(decoded);
      } catch {
        setUser(null);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <>
      <AppBar position="static" elevation={1} sx={{
        background: 'linear-gradient(90deg, #232526 0%, #414345 100%)',
        minHeight: 56,
        justifyContent: 'center',
        boxShadow: '0 2px 8px 0 rgba(0,0,0,0.04)',
      }}>
        <Toolbar sx={{ minHeight: 56, px: { xs: 2, md: 6 } }}>
          <Typography variant="h5" fontWeight={700} color="#fff" sx={{ letterSpacing: 1, fontFamily: 'Montserrat, Roboto, Arial' }}>
            FreshMart <span style={{fontWeight:400, color:'#b2dfdb'}}>AI Shopping Assistant</span>
          </Typography>
        </Toolbar>
      </AppBar>
      <Routes>
        <Route path="/" element={user ? (user.role === 'admin' || user.role === 'manager' ? <AdminDashboard user={user} /> : <CustomerView user={user} />) : <Auth setUser={setUser} mode="login" />} />
        <Route path="/admin" element={user && (user.role === 'admin' || user.role === 'manager') ? <AdminDashboard user={user} /> : <Auth setUser={setUser} mode="login" />} />
        <Route path="/login" element={<Auth setUser={setUser} mode="login" />} />
        <Route path="/signup" element={<Auth setUser={setUser} mode="signup" />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
