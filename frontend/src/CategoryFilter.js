import React from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';

function CategoryFilter({ categories, selected, onChange }) {
  return (
    <ToggleButtonGroup
      value={selected}
      exclusive
      onChange={(e, val) => onChange(val)}
      sx={{ mb: 3 }}
    >
      <ToggleButton value="all">All</ToggleButton>
      {categories.map(cat => (
        <ToggleButton key={cat} value={cat}>{cat}</ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export default CategoryFilter;
