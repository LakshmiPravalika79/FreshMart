import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemAvatar, Avatar, ListItemText, IconButton, Button } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';

const API = 'http://localhost:5000';

function Cart({ onOrderPlaced, onCartChange }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchCart();
    // eslint-disable-next-line
  }, []);

  const fetchCart = () => {
    setLoading(true);
    axios.get(`${API}/cart`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(r => {
        setItems(r.data);
        if (onCartChange) {
          const count = r.data.reduce((sum, i) => sum + i.quantity, 0);
          onCartChange(count);
        }
      })
      .finally(() => setLoading(false));
  };

  const removeItem = (id) => {
    axios.delete(`${API}/cart/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(fetchCart);
  };

  const placeOrder = () => {
    setPlacing(true);
    axios.post(`${API}/order`, {}, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(() => {
        setMsg('Order placed!');
        fetchCart();
        if (onOrderPlaced) onOrderPlaced();
        if (onCartChange) onCartChange(0);
      })
      .catch(e => setMsg(e.response?.data?.error || 'Error'))
      .finally(() => setPlacing(false));
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6">Your Cart</Typography>
      {msg && <Typography color="success.main">{msg}</Typography>}
      <List>
        {items.map(item => (
          <ListItem key={item.id} secondaryAction={
            <IconButton edge="end" onClick={() => removeItem(item.id)}><DeleteIcon /></IconButton>
          }>
            <ListItemAvatar>
              <Avatar src={item.image} alt={item.name} />
            </ListItemAvatar>
            <ListItemText primary={item.name} secondary={`Qty: ${item.quantity}`} />
          </ListItem>
        ))}
      </List>
      <Button variant="contained" onClick={placeOrder} disabled={placing || items.length === 0} sx={{ mt: 2 }}>
        Place Order
      </Button>
    </Box>
  );
}

export default Cart;
