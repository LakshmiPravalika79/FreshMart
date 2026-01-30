import React from 'react';
import { Box, Typography, Grid } from '@mui/material';
import ProductCard from '../ProductCard';

export default function HeroRecommendations({ picks, onAdd }) {
  return (
    <Box sx={{ background: '#f5f5f5', borderRadius: 4, p: 4, mb: 4, boxShadow: 2 }}>
      <Typography variant="h4" fontWeight={800} mb={1} sx={{ fontFamily: 'Inter, Roboto, Arial', color: '#222' }}>
        Personalized Picks for You
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" mb={3}>
        Based on your recent activity
      </Typography>
      <Grid container spacing={3} direction="row" wrap="nowrap" sx={{ overflowX: 'auto' }}>
        {picks.map(product => (
          <Grid item key={product.id} sx={{ minWidth: 320 }}>
            <ProductCard product={product} showPrice showAdd onAdd={onAdd} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
