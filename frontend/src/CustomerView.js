import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Drawer, Snackbar, Alert } from '@mui/material';
import Cart from './Cart';
import OrderHistory from './OrderHistory';
import Navbar from './components/Navbar';
import ProductCard from './ProductCard';
import HeroRecommendations from './components/HeroRecommendations';
import RecommendationSection from './components/RecommendationSection';
import BundleSection from './components/BundleSection';
import CategoryGrid from './components/CategoryGrid';
import ChatWidget from './components/ChatWidget';


const API = 'http://localhost:5000';
function getToken() { return localStorage.getItem('token'); }

export default function CustomerView({ user }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [personalized, setPersonalized] = useState([]);
  const [bundle, setBundle] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [chat, setChat] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Add to cart handler
  // Helper to refresh recommendations and bundle
  const refreshRecommendationsAndBundle = async () => {
    try {
      const [recRes, bundleRes] = await Promise.all([
        axios.get(`${API}/recommendations`, { headers: { Authorization: `Bearer ${getToken()}` } }),
        axios.get(`${API}/bundle`, { headers: { Authorization: `Bearer ${getToken()}` } })
      ]);
      setRecommendations(recRes.data.products);
      setPersonalized(recRes.data.products.slice(0, 4));
      setBundle(bundleRes.data.bundle);
    } catch {}
  };

  const handleAddToCart = async (product) => {
    try {
      await axios.post(`${API}/cart`, { product_id: product.id, quantity: 1 }, { headers: { Authorization: `Bearer ${getToken()}` } });
      setCartCount(c => c + 1);
      setSnackbar({ open: true, message: `${product.name} added to cart!`, severity: 'success' });
      setCartOpen(true); // Auto-open cart drawer
      refreshRecommendationsAndBundle();
    } catch (e) {
      setSnackbar({ open: true, message: 'Failed to add to cart', severity: 'error' });
    }
  };

  useEffect(() => {
    axios.get(`${API}/cart`, { headers: { Authorization: `Bearer ${getToken()}` } }).then(r => setCartCount(r.data.reduce((sum, i) => sum + i.quantity, 0)));
    axios.get(`${API}/products`, { headers: { Authorization: `Bearer ${getToken()}` } }).then(r => {
      setProducts(r.data);
      setCategories([...new Set(r.data.map(p => p.category))]);
    });
    axios.get(`${API}/recommendations`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => {
        setRecommendations(r.data.products);
        setPersonalized(r.data.products.slice(0, 4));
      });
    axios.get(`${API}/bundle`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => setBundle(r.data.bundle));
  }, []);

  // Filter products and recommendations
  const filteredProducts = products.filter(p =>
    (category === 'all' || p.category === category) &&
    (search === '' || p.name.toLowerCase().includes(search.toLowerCase()))
  );
  const filteredRecommendations = recommendations.filter(p =>
    (category === 'all' || p.category === category) &&
    (search === '' || p.name.toLowerCase().includes(search.toLowerCase()))
  );

  const [closeMenuSignal, setCloseMenuSignal] = useState(0);
  const handleCartClick = () => {
    setCartOpen(true);
    setCloseMenuSignal(s => s + 1);
  };
  const handleProfileClick = () => {
    setOrderOpen(true);
    setCloseMenuSignal(s => s + 1);
  };
  const handleChatOpen = () => setChatOpen(true);
  const handleChatClose = () => setChatOpen(false);
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setChat([...chat, { role: 'user', content: message }]);
    try {
      const res = await axios.post(`${API}/chat`, { message }, { headers: { Authorization: `Bearer ${getToken()}` } });
      setChat(c => [...c, { role: 'assistant', content: res.data.reply }]);
    } catch {
      setChat(c => [...c, { role: 'assistant', content: 'Sorry, AI is unavailable.' }]);
    }
    setMessage('');
    setLoading(false);
  };

  return (
    <Box sx={{ background: '#f8fafc', minHeight: '100vh' }}>
      <Navbar
        onCartClick={handleCartClick}
        onProfileClick={handleProfileClick}
        onChatClick={handleChatOpen}
        cartCount={cartCount}
        closeMenuSignal={closeMenuSignal}
        onSearch={setSearch}
        onCategory={setCategory}
        categories={categories}
        onLogout={() => {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }}
      />
      <Box sx={{ maxWidth: 1400, mx: 'auto', p: { xs: 1, md: 3 } }}>
        <HeroRecommendations picks={personalized} onAdd={handleAddToCart} />
        <RecommendationSection recommendations={filteredRecommendations} onAdd={handleAddToCart} />
        <BundleSection bundle={bundle} onAdd={handleAddToCart} />
        {/* Show filtered products if not empty and not all are in recommendations */}
        {filteredProducts.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Box sx={{ fontWeight: 700, fontSize: 20, mb: 2, color: '#009688' }}>All Products</Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
              ))}
            </Box>
          </Box>
        )}
        <CategoryGrid />
      </Box>
      <Drawer anchor="right" open={cartOpen} onClose={() => setCartOpen(false)}
        PaperProps={{ sx: { zIndex: 2000 } }}
      >
        <Box sx={{ width: 350, p: 2 }}>
          <Cart onOrderPlaced={() => setOrderOpen(true)} onCartChange={setCartCount} />
        </Box>
      </Drawer>
      <Drawer anchor="right" open={orderOpen} onClose={() => setOrderOpen(false)}
        PaperProps={{ sx: { zIndex: 2000 } }}
      >
        <Box sx={{ width: 400, p: 2 }}>
          <OrderHistory />
        </Box>
      </Drawer>
      <ChatWidget chat={chat} onSend={handleSendMessage} open={chatOpen} onOpen={handleChatOpen} onClose={handleChatClose} loading={loading} message={message} setMessage={setMessage} />
      <Snackbar open={snackbar.open} autoHideDuration={2500} onClose={() => setSnackbar(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
