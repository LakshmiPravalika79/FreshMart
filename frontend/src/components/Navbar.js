import React from 'react';
import { AppBar, Toolbar, Typography, Box, InputBase, IconButton, Menu, MenuItem, Avatar, Button, Badge } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

const categories = ['Dairy', 'Bakery', 'Breakfast', 'Dinner', 'Vegetables'];

export default function Navbar({ onCartClick, onProfileClick, onChatClick, cartCount, closeMenuSignal, onSearch, onCategory, categories, onLogout }) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  // Close menu when closeMenuSignal changes
  React.useEffect(() => {
    if (anchorEl) setAnchorEl(null);
  }, [closeMenuSignal]);
  const [searchValue, setSearchValue] = React.useState('');
  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    onSearch && onSearch(e.target.value);
  };
  const handleCategoryClick = (cat) => {
    onCategory && onCategory(cat);
    handleMenuClose();
  };
  return (
    <AppBar position="sticky" elevation={2} sx={{ background: '#fff', color: '#222', boxShadow: '0 2px 8px #e0e0e0', zIndex: 1400 }}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        {/* Logo */}
        <Typography variant="h5" fontWeight={800} sx={{ color: '#009688', fontFamily: 'Inter, Roboto, Arial', letterSpacing: 1 }}>
          FreshMart
        </Typography>
        {/* Search Bar */}
        <Box sx={{ flex: 1, mx: 3, display: 'flex', alignItems: 'center', maxWidth: 500, background: '#f5f5f5', borderRadius: 2, px: 2 }}>
          <InputBase
            placeholder="Search for groceries..."
            sx={{ flex: 1, fontSize: 17, fontFamily: 'Inter, Roboto, Arial' }}
            value={searchValue}
            onChange={handleSearchChange}
          />
          <IconButton size="small" sx={{ color: '#009688' }}><SearchIcon /></IconButton>
        </Box>
        {/* Categories Dropdown */}
        <Button onClick={handleMenuOpen} endIcon={<ArrowDropDownIcon />} sx={{ color: '#222', fontWeight: 600, fontFamily: 'Inter, Roboto, Arial', mx: 1 }}>
          Categories
        </Button>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose} 
          PaperProps={{ sx: { zIndex: 1500 } }}
        >
          <MenuItem key="all" onClick={() => handleCategoryClick('all')}>All</MenuItem>
          {categories && categories.map(cat => <MenuItem key={cat} onClick={() => handleCategoryClick(cat)}>{cat}</MenuItem>)}
        </Menu>
        {/* AI Assistant Button */}
        <Button onClick={onChatClick} startIcon={<ChatBubbleOutlineIcon />} sx={{ color: '#009688', fontWeight: 700, fontFamily: 'Inter, Roboto, Arial', mx: 1 }}>
          AI Assistant
        </Button>
        {/* Cart Icon with Badge */}
        <IconButton onClick={onCartClick} sx={{ color: '#222', mx: 1 }}>
          <Badge badgeContent={cartCount} color="primary" overlap="circular" invisible={!cartCount}>
            <ShoppingCartIcon fontSize="large" />
          </Badge>
        </IconButton>
        {/* Profile Icon */}
        <IconButton onClick={onProfileClick} sx={{ color: '#222', mx: 1 }}><AccountCircleIcon fontSize="large" /></IconButton>
        {/* Logout Button */}
        {onLogout && (
          <Button onClick={onLogout} color="error" variant="outlined" sx={{ ml: 2, fontWeight: 600, borderRadius: 2 }}>
            Logout
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
