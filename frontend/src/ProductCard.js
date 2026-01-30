import React, { useState } from 'react';
// Default fallback image for missing/broken product images
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80';
import { Card, CardContent, CardMedia, Typography, Button, Box, Collapse } from '@mui/material';
import ProductReviews from './ProductReviews';

function ProductCard({ product, onAdd }) {
  const [showReviews, setShowReviews] = useState(false);
  return (
    <Card sx={{
      maxWidth: 320,
      m: 2,
      boxShadow: 6,
      borderRadius: 4,
      transition: 'transform 0.18s, box-shadow 0.18s',
      '&:hover': {
        transform: 'translateY(-6px) scale(1.03)',
        boxShadow: '0 8px 32px 0 rgba(0,150,136,0.18)',
      },
      background: 'linear-gradient(135deg, #f8fafc 60%, #e0f7fa 100%)',
      border: '1.5px solid #e0e0e0',
    }}>
      <Box sx={{ position: 'relative', height: 200, overflow: 'hidden', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
        <CardMedia
          component="img"
          height="200"
          image={product.image || FALLBACK_IMAGE}
          alt={product.name}
          onError={e => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
          sx={{
            objectFit: 'cover',
            width: '100%',
            height: '100%',
            filter: 'brightness(0.98) contrast(1.08)',
            transition: 'filter 0.2s',
            '&:hover': { filter: 'brightness(1.04) contrast(1.12)' },
          }}
        />
        {/* Optionally, add a subtle overlay or badge for realism */}
      </Box>
      <CardContent>
        <Typography gutterBottom variant="h6" component="div" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>
          {product.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: 15 }}>
          Category: <span style={{ color: '#009688', fontWeight: 600 }}>{product.category}</span>
        </Typography>
        <Box mt={2} display="flex" gap={1}>
          <Button variant="contained" color="primary" onClick={() => onAdd(product)} fullWidth sx={{ fontWeight: 700, fontSize: 16, borderRadius: 2 }}>
            Add
          </Button>
          <Button variant="outlined" color="secondary" onClick={() => setShowReviews(v => !v)} fullWidth sx={{ fontWeight: 700, fontSize: 16, borderRadius: 2 }}>
            {showReviews ? 'Hide Reviews' : 'Reviews'}
          </Button>
        </Box>
        <Collapse in={showReviews}>
          <ProductReviews productId={product.id} />
        </Collapse>
      </CardContent>
    </Card>
  );
}

export default ProductCard;
