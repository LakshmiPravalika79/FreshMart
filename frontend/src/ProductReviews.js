import React, { useState, useEffect } from 'react';
import { Box, Typography, Rating, TextField, Button, List, ListItem, ListItemText } from '@mui/material';
import axios from 'axios';

const API = 'http://localhost:5000';

function ProductReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line
  }, [productId]);

  const fetchReviews = () => {
    axios.get(`${API}/reviews/${productId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(r => setReviews(r.data));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    axios.post(`${API}/reviews/${productId}`, { rating, review }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(() => {
        setRating(0);
        setReview('');
        fetchReviews();
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle1" fontWeight={600}>Reviews</Typography>
      <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
        <Rating value={rating} onChange={(_, v) => setRating(v)} />
        <TextField
          label="Write a review"
          value={review}
          onChange={e => setReview(e.target.value)}
          size="small"
          sx={{ mx: 2, width: 250 }}
        />
        <Button type="submit" variant="contained" disabled={submitting || !rating}>Submit</Button>
      </form>
      <List>
        {reviews.map(r => (
          <ListItem key={r.id} alignItems="flex-start">
            <ListItemText
              primary={<><Rating value={r.rating} readOnly size="small" /> {r.email}</>}
              secondary={<>{r.review} <span style={{ color: '#888', fontSize: 12 }}>({new Date(r.timestamp).toLocaleString()})</span></>}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}

export default ProductReviews;
