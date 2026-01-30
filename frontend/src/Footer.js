import React from 'react';
import { Box, Typography, Grid, Paper, Link } from '@mui/material';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import SpaIcon from '@mui/icons-material/Spa';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const features = [
  { icon: LocalOfferIcon, color: '#009688', label: 'Real-time Offers' },
  { icon: SpaIcon, color: '#43a047', label: 'Tailored Wellness' },
  { icon: ShoppingCartIcon, color: '#ff9800', label: 'Easy Shopping' },
];

export default function Footer() {
  return (
    <Box component="footer" sx={{
      background: 'linear-gradient(120deg, #e0f7fa 0%, #f5f5f5 100%)',
      py: { xs: 4, md: 6 },
      px: { xs: 1, md: 4 },
      borderTopLeftRadius: 40,
      borderTopRightRadius: 40,
      boxShadow: 6,
      mt: 8,
      backdropFilter: 'blur(8px)',
      border: '1.5px solid #e0e0e0',
      maxWidth: '1200px',
      mx: 'auto',
    }}>
      <Typography variant="h4" align="center" sx={{
        fontWeight: 800,
        mb: 4,
        letterSpacing: 2,
        background: 'linear-gradient(90deg, #009688 30%, #43a047 70%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textShadow: '0 2px 8px rgba(67,160,71,0.08)'
      }}>
        Features
      </Typography>
      <Grid container spacing={4} justifyContent="center" alignItems="center" columns={12}>
        {features.map((f, idx) => {
          const Icon = f.icon;
          return (
            <Grid item columns={4} key={idx}>
              <Paper elevation={6} sx={{
                p: 3,
                borderRadius: 6,
                textAlign: 'center',
                background: 'rgba(255,255,255,0.85)',
                mb: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 24px 0 rgba(0,0,0,0.08)',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-6px) scale(1.04)',
                  boxShadow: '0 8px 32px 0 rgba(0,150,136,0.18)',
                },
              }}>
                <Box sx={{
                  width: 70,
                  height: 70,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${f.color}22 0%, #fff 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2,
                  boxShadow: `0 2px 12px 0 ${f.color}33`,
                }}>
                  <Icon sx={{ fontSize: 38, color: f.color }} />
                </Box>
                <Typography variant="subtitle1" color="text.primary" sx={{ mt: 1, fontWeight: 600, letterSpacing: 0.5 }}>
                  {f.label}
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
      <Box sx={{ mt: 5, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h6" sx={{
          fontWeight: 800,
          mb: 1,
          letterSpacing: 1.5,
          color: '#009688',
          textShadow: '0 2px 8px rgba(0,150,136,0.08)'
        }}>
          Team
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2, fontWeight: 500, fontSize: 18, letterSpacing: 0.5 }}>
          Lakshmi Pravalika, Madhavi, Pratima, Charaneeswar
        </Typography>
      </Box>
      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 15, letterSpacing: 0.5, opacity: 0.8 }}>
          &copy; {new Date().getFullYear()} FreshMart. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
}
