import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, List, ListItem, ListItemText, Divider } from '@mui/material';

const API = 'http://localhost:5000';

function AdminAdvancedStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(r => setStats(r.data));
  }, []);

  if (!stats) return <div>Loading...</div>;

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h5" mb={2}>Advanced Analytics</Typography>
      <Divider />
      <Typography variant="subtitle1" mt={2}>Top Users</Typography>
      <List>
        {stats.topUsers.map(u => (
          <ListItem key={u.email}><ListItemText primary={u.email} secondary={`Interactions: ${u.cnt}`} /></ListItem>
        ))}
      </List>
      <Divider />
      <Typography variant="subtitle1" mt={2}>Sales by Category</Typography>
      <List>
        {stats.salesByCategory.map(c => (
          <ListItem key={c.category}><ListItemText primary={c.category} secondary={`Sold: ${c.sold}`} /></ListItem>
        ))}
      </List>
      <Divider />
      <Typography variant="subtitle1" mt={2}>Top Products</Typography>
      <List>
        {stats.productPopularity.map(p => (
          <ListItem key={p.name}><ListItemText primary={p.name} secondary={`Sold: ${p.sold}`} /></ListItem>
        ))}
      </List>
    </Box>
  );
}

export default AdminAdvancedStats;
