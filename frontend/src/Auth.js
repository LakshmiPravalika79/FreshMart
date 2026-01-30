import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, Typography, TextField, Button, Box, Alert, CircularProgress, Grid, Paper, Avatar } from '@mui/material';

const API = 'http://localhost:5000';

function Auth({ setUser, mode }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = mode === 'signup' ? { email, password, role } : { email, password };
      const res = await axios.post(`${API}/${mode}`, payload);
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      if (res.data.user.role === 'admin' || res.data.user.role === 'manager') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error');
    }
    setLoading(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', width: '100vw', p: 0, m: 0, overflow: 'auto',
      background: `linear-gradient(rgba(0,0,0,0.45),rgba(0,0,0,0.45)), url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1500&q=80') center/cover no-repeat`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <Box sx={{
        width: { xs: '100%', md: '85%' },
        maxWidth: 1400,
        minHeight: 600,
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        position: 'relative',
        mt: { xs: 6, md: 0 },
      }}>
        {/* U-shaped left card */}
        <Box sx={{
          width: { xs: '100%', md: 420 },
          minWidth: 320,
          bgcolor: 'rgba(255,255,255,0.98)',
          boxShadow: 8,
          borderTopLeftRadius: 60,
          borderBottomLeftRadius: 60,
          borderTopRightRadius: 60,
          borderBottomRightRadius: { xs: 60, md: 0 },
          borderRight: { md: '8px solid #e0f2f1', xs: 'none' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          p: 4,
          zIndex: 2,
        }}>
          <Typography variant="h4" fontWeight={800} color="#009688" mb={1} align="center">
            {mode === 'login' ? 'Login to FreshMart' : 'Join FreshMart'}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" mb={2} align="center">
            {mode === 'login' ? 'Sign in to personalize your grocery experience.' : 'Create your account and start shopping smarter!'}
          </Typography>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%' }}>
            <TextField
              type="email"
              label="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
              sx={{ mb: 2 }}
            />
            <TextField
              type="password"
              label="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              sx={{ mb: 2 }}
            />
            {mode === 'signup' && (
              <TextField
                select
                label="Role"
                value={role}
                onChange={e => setRole(e.target.value)}
                SelectProps={{ native: true }}
                sx={{ mb: 2 }}
              >
                <option value="customer">Customer</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </TextField>
            )}
            <Button type="submit" variant="contained" color="primary" disabled={loading} sx={{ fontWeight: 600, fontSize: 18 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : (mode === 'login' ? 'LOGIN' : 'SIGN UP')}
            </Button>
          </form>
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          <Box mt={3} textAlign="center">
            {mode === 'login' ? (
              <>Don't have an account? <Button variant="text" onClick={() => navigate('/signup')} sx={{ color: '#00bfa5', fontWeight: 700 }}>SIGN UP</Button></>
            ) : (
              <>Already have an account? <Button variant="text" onClick={() => navigate('/login')} sx={{ color: '#00bfa5', fontWeight: 700 }}>LOGIN</Button></>
            )}
          </Box>
          <Box mt={4} textAlign="center">
            <Typography variant="h6" color="#009688" fontWeight={700} mb={1}>About FreshMart</Typography>
            <Typography variant="body2" color="text.secondary">
              FreshMart is a GenAI-powered retail personalization platform for smarter, more engaging grocery shopping. Built for the future of retail.
            </Typography>
          </Box>
        </Box>
        {/* Hero Text Overlay */}
        <Box sx={{
          flex: 1,
          minWidth: 320,
          maxWidth: 700,
          bgcolor: 'rgba(30,40,60,0.45)',
          borderRadius: 8,
          p: { xs: 3, md: 6 },
          ml: { md: 4, xs: 0 },
          zIndex: 1,
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          boxShadow: 6,
        }}>
          <Typography variant="h2" fontWeight={900} mb={2} sx={{ textShadow: '0 4px 24px #0008' }}>
            FreshMart
          </Typography>
          <Typography variant="h5" fontWeight={500} mb={4} sx={{ textShadow: '0 2px 12px #0007' }}>
            Your AI-powered personalized grocery experience
          </Typography>
          <Typography variant="body1" fontSize={18} sx={{ opacity: 0.92 }}>
            Discover, shop, and get recommendations tailored just for you. Fast, smart, and fresh—every time you shop.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default Auth;
