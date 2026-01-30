import React from 'react';
import { Box, Typography, Grid } from '@mui/material';
import ProductCard from '../ProductCard';

export default function RecommendationSection({ recommendations, onAdd }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" fontWeight={700} mb={2} sx={{ fontFamily: 'Inter, Roboto, Arial', color: '#222' }}>
        Recommended For You
      </Typography>
      <Grid container spacing={2} direction="row" wrap="nowrap" sx={{ overflowX: 'auto' }}>
        {recommendations.map(product => (
          <Grid item key={product.id} sx={{ minWidth: 260 }}>
            <ProductCard product={product} showPrice showAdd onAdd={onAdd} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
