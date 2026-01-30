import React from 'react';
import { Box, Typography, Stack, Card, CardContent, Divider } from '@mui/material';
import ProductCard from '../ProductCard';

export default function BundleSection({ bundle, onAdd }) {
  if (!bundle || bundle.length < 2) return null;
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" fontWeight={700} mb={2} sx={{ fontFamily: 'Inter, Roboto, Arial', color: '#222' }}>
        Frequently Bought Together
      </Typography>
      <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 3, boxShadow: 2, background: '#f8fafc' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          {bundle.map((product, idx) => (
            <React.Fragment key={product.id}>
              <ProductCard product={product} showPrice showAdd compact onAdd={onAdd} />
              {idx < bundle.length - 1 && <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />}
            </React.Fragment>
          ))}
        </Stack>
        <Typography variant="subtitle1" fontWeight={600} sx={{ ml: 3, color: '#009688' }}>
          Buy as Bundle
        </Typography>
      </Card>
    </Box>
  );
}
