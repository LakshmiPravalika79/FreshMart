import React, { useState } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

function ProductSearch({ onSearch }) {
  const [query, setQuery] = useState('');

  const handleChange = (e) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <TextField
      label="Search products"
      variant="outlined"
      size="small"
      value={query}
      onChange={handleChange}
      sx={{ mb: 3, width: 350 }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton edge="end" disabled>
              <SearchIcon />
            </IconButton>
          </InputAdornment>
        )
      }}
    />
  );
}

export default ProductSearch;
