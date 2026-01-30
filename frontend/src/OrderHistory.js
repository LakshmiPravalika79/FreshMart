import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemAvatar, Avatar, ListItemText } from '@mui/material';
import axios from 'axios';

const API = 'http://localhost:5000';

function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios.get(`${API}/orders`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(r => setOrders(r.data));
  }, []);

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6">Order History</Typography>
      {orders.map(order => (
        <Box key={order.id} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">Order #{order.id} - {new Date(order.timestamp).toLocaleString()}</Typography>
          <List>
            {order.items.map(item => (
              <ListItem key={item.id}>
                <ListItemAvatar>
                  <Avatar src={item.image} alt={item.name} />
                </ListItemAvatar>
                <ListItemText primary={item.name} secondary={`Qty: ${item.quantity}`} />
              </ListItem>
            ))}
          </List>
        </Box>
      ))}
    </Box>
  );
}

export default OrderHistory;
