import React from 'react';
import { Box, Typography, Grid, Paper } from '@mui/material';
import LocalGroceryStoreIcon from '@mui/icons-material/LocalGroceryStore';
import BakeryDiningIcon from '@mui/icons-material/BakeryDining';
import FreeBreakfastIcon from '@mui/icons-material/FreeBreakfast';
import DinnerDiningIcon from '@mui/icons-material/DinnerDining';
import SpaIcon from '@mui/icons-material/Spa';

const categories = [
  { name: 'Dairy', icon: <LocalGroceryStoreIcon sx={{ fontSize: 40, color: '#43a047' }} /> },
  { name: 'Bakery', icon: <BakeryDiningIcon sx={{ fontSize: 40, color: '#ff9800' }} /> },
  { name: 'Breakfast', icon: <FreeBreakfastIcon sx={{ fontSize: 40, color: '#009688' }} /> },
  { name: 'Dinner', icon: <DinnerDiningIcon sx={{ fontSize: 40, color: '#3f51b5' }} /> },
  { name: 'Vegetables', icon: <SpaIcon sx={{ fontSize: 40, color: '#388e3c' }} /> },
];

export default function CategoryGrid() {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" fontWeight={700} mb={2} sx={{ fontFamily: 'Inter, Roboto, Arial', color: '#222' }}>
        Shop by Category
      </Typography>
      <Grid container spacing={3} justifyContent="center">
        {categories.map(cat => (
          <Grid item key={cat.name} xs={6} sm={4} md={2}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, textAlign: 'center', background: '#fff', boxShadow: '0 2px 8px #e0e0e0' }}>
              {cat.icon}
              <Typography variant="subtitle1" fontWeight={600} mt={1}>{cat.name}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
