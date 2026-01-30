// Map of product names to specific Unsplash image URLs
const productImageMap = {
  'Bananas': 'https://images.unsplash.com/photo-1574226516831-e1dff420e8e9?auto=format&fit=crop&w=400&q=80',
  'Apples': 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=400&q=80',
  'Broccoli': 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=400&q=80',
  'Carrots': 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=400&q=80',
  'Milk': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Cheese': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
  'Chicken Breast': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
  'Salmon': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
  'Bread': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Eggs': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Orange Juice': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
  'Yogurt': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Tomatoes': 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=400&q=80',
  'Potatoes': 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=400&q=80',
  'Spinach': 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=400&q=80',
  'Strawberries': 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=400&q=80',
  'Ground Beef': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Butter': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Cereal': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Soda': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
};

// Admin endpoint to update all product images to unique Unsplash images
app.post('/admin/update-images', authenticateToken, async (req, res) => {
  if (!req.user.role || (req.user.role !== 'admin' && req.user.role !== 'manager')) return res.status(403).json({ error: 'Forbidden' });
  const products = await db.all('SELECT * FROM products');
  let updated = 0;
  for (const product of products) {
    const newImage = productImageMap[product.name] || product.image;
    await db.run('UPDATE products SET image = ? WHERE id = ?', [newImage, product.id]);
    updated++;
  }
  res.json({ success: true, updated });
});
// All code that uses db must be inside this function or after db is initialized

import express from 'express';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import dotenv from 'dotenv';
import { geminiChat } from './gemini.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Load environment variables
dotenv.config();
// Removed OpenAI import; using Gemini now
console.log('Loaded GEMINI_API_KEY:', process.env.GEMINI_API_KEY);
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

let db;

async function initDb() {
    db = await open({
      filename: './freshmart.db',
      driver: sqlite3.Database
    });
    await db.exec(`CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    )`);
    await db.exec(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      timestamp TEXT
    )`);
    await db.exec(`CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER
    )`);
    // Cart endpoints
    app.get('/cart', authenticateToken, async (req, res) => {
      const items = await db.all('SELECT c.*, p.name, p.image FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?', [req.user.id]);
      res.json(items);
    });
    app.post('/cart', authenticateToken, async (req, res) => {
      const { product_id, quantity } = req.body;
      if (!product_id || !quantity) return res.status(400).json({ error: 'Product and quantity required' });
      const existing = await db.get('SELECT * FROM cart WHERE user_id = ? AND product_id = ?', [req.user.id, product_id]);
      if (existing) {
        await db.run('UPDATE cart SET quantity = quantity + ? WHERE id = ?', [quantity, existing.id]);
      } else {
        await db.run('INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)', [req.user.id, product_id, quantity]);
      }

      // Log user activity and update preferences for recommendations
      const product = await db.get('SELECT * FROM products WHERE id = ?', [product_id]);
      if (product) {
        // Update user_pref
        const pref = await db.get('SELECT * FROM user_pref WHERE user_id = ? AND category = ?', [req.user.id, product.category]);
        if (pref) {
          await db.run('UPDATE user_pref SET score = score + 1 WHERE user_id = ? AND category = ?', [req.user.id, product.category]);
        } else {
          await db.run('INSERT INTO user_pref (user_id, category, score) VALUES (?, ?, 1)', [req.user.id, product.category]);
        }
        // Log activity
        await db.run('INSERT INTO user_activity (user_id, product, category, timestamp) VALUES (?, ?, ?, ?)', [req.user.id, product.name, product.category, new Date().toISOString()]);
      }

      res.json({ success: true });
    });
    app.delete('/cart/:id', authenticateToken, async (req, res) => {
      await db.run('DELETE FROM cart WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
      res.json({ success: true });
    });
    // Place order
    app.post('/order', authenticateToken, async (req, res) => {
      const cartItems = await db.all('SELECT * FROM cart WHERE user_id = ?', [req.user.id]);
      if (cartItems.length === 0) return res.status(400).json({ error: 'Cart is empty' });
      const result = await db.run('INSERT INTO orders (user_id, timestamp) VALUES (?, ?)', [req.user.id, new Date().toISOString()]);
      const orderId = result.lastID;
      for (const item of cartItems) {
        await db.run('INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)', [orderId, item.product_id, item.quantity]);
      }
      await db.run('DELETE FROM cart WHERE user_id = ?', [req.user.id]);
      res.json({ success: true, orderId });
    });
    // Get order history
    app.get('/orders', authenticateToken, async (req, res) => {
      const orders = await db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY timestamp DESC', [req.user.id]);
      for (const order of orders) {
        order.items = await db.all('SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [order.id]);
      }
      res.json(orders);
    });
  db = await open({
    filename: './freshmart.db',
    driver: sqlite3.Database
  });

  // Create tables
  await db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    is_admin INTEGER DEFAULT 0
  )`);

  // --- MIGRATION: Add role column and migrate is_admin to role ---
  // 1. Add 'role' column if it doesn't exist
  const userCols = await db.all("PRAGMA table_info(users)");
  if (!userCols.some(col => col.name === 'role')) {
    await db.exec('ALTER TABLE users ADD COLUMN role TEXT');
  }
  // 2. Migrate is_admin to role
  await db.run("UPDATE users SET role = 'admin' WHERE is_admin = 1");
  await db.run("UPDATE users SET role = 'customer' WHERE is_admin = 0 OR is_admin IS NULL");
  await db.exec(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT,
    category TEXT,
    image TEXT
  )`);
  await db.exec(`CREATE TABLE IF NOT EXISTS user_pref (
    user_id INTEGER,
    category TEXT,
    score INTEGER,
    PRIMARY KEY (user_id, category)
  )`);
  await db.exec(`CREATE TABLE IF NOT EXISTS product_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    user_id INTEGER,
    rating INTEGER,
    review TEXT,
    timestamp TEXT
  )`);
  await db.exec(`CREATE TABLE IF NOT EXISTS user_activity (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    product TEXT,
    category TEXT,
    timestamp TEXT
  )`);

  // Insert sample products if not present
  const count = (await db.get('SELECT COUNT(*) as cnt FROM products')).cnt;
  if (count === 0) {
    const sampleProducts = [
      { name: 'Bananas', category: 'Fruits', image: 'https://images.unsplash.com/photo-1574226516831-e1dff420e8e9?auto=format&fit=crop&w=400&q=80' },
      { name: 'Apples', category: 'Fruits', image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=400&q=80' },
      { name: 'Broccoli', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=400&q=80' },
      { name: 'Carrots', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=400&q=80' },
      { name: 'Milk', category: 'Dairy', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Cheese', category: 'Dairy', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80' },
      { name: 'Chicken Breast', category: 'Meat', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Salmon', category: 'Meat', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80' },
      { name: 'Bread', category: 'Bakery', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Eggs', category: 'Dairy', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Orange Juice', category: 'Beverages', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80' },
      { name: 'Yogurt', category: 'Dairy', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Tomatoes', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=400&q=80' },
      { name: 'Potatoes', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=400&q=80' },
      { name: 'Spinach', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=400&q=80' },
      { name: 'Strawberries', category: 'Fruits', image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=400&q=80' },
      { name: 'Ground Beef', category: 'Meat', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Butter', category: 'Dairy', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Cereal', category: 'Bakery', image: 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Soda', category: 'Beverages', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80' }
    ];
    for (const p of sampleProducts) {
      await db.run('INSERT INTO products (name, category, image) VALUES (?, ?, ?)', [p.name, p.category, p.image]);
    }
  }
}

// OpenAI setup
// Removed OpenAI setup; using Gemini now

// JWT middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// Auth routes
app.post('/signup', async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const userRole = role && ['admin', 'manager', 'customer'].includes(role) ? role : 'customer';
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = await db.run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [email, hash, userRole]);
    const user = { id: result.lastID, email, role: userRole };
    const token = jwt.sign(user, process.env.JWT_SECRET);
    res.json({ token, user });
  } catch (e) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET);
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

// API routes
app.get('/products', authenticateToken, async (req, res) => {
  const products = await db.all('SELECT * FROM products');
  res.json(products);
});

// Smarter recommendations: collaborative filtering + AI fallback
app.get('/recommendations', authenticateToken, async (req, res) => {
  // 1. Always include most recent cart additions and reviews
  const recentCart = await db.all('SELECT p.* FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?', [req.user.id]);
  const recentReviews = await db.all('SELECT p.* FROM product_reviews r JOIN products p ON r.product_id = p.id WHERE r.user_id = ?', [req.user.id]);
  let products = [...recentCart, ...recentReviews];
  // 2. Collaborative filtering: find users with similar preferences
  const userPrefs = await db.all('SELECT category FROM user_pref WHERE user_id = ? AND score > 0', [req.user.id]);
  let explanation = '';
  if (userPrefs.length > 0) {
    const categories = userPrefs.map(p => `'${p.category}'`).join(',');
    const similarUsers = await db.all(`SELECT DISTINCT user_id FROM user_pref WHERE category IN (${categories}) AND user_id != ?`, [req.user.id]);
    if (similarUsers.length > 0) {
      const userIds = similarUsers.map(u => u.user_id).join(',');
      const similarProducts = await db.all(`SELECT DISTINCT p.* FROM products p
        JOIN cart c ON p.id = c.product_id AND c.user_id IN (${userIds})
        UNION
        SELECT DISTINCT p.* FROM products p
        JOIN product_reviews r ON p.id = r.product_id AND r.user_id IN (${userIds})`);
      products = products.concat(similarProducts);
      explanation = 'Recommended based on your recent activity and similar users.';
    }
  }
  // Remove duplicates
  const seen = new Set();
  products = products.filter(p => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
  // 3. If not enough, fallback to AI suggestion
  if (!products || products.length < 3) {
    try {
      const allProducts = await db.all('SELECT * FROM products');
      const userHistory = await db.all('SELECT * FROM user_activity WHERE user_id = ?', [req.user.id]);
      const aiPrompt = `User has interacted with: ${userHistory.map(a => a.product).join(', ')}. Suggest 5 grocery products from this list: ${allProducts.map(p => p.name).join(', ')} that the user might like, as a JSON array of product names.`;
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a helpful AI grocery recommendation engine.' },
          { role: 'user', content: aiPrompt }
        ]
      });
      const names = JSON.parse(completion.choices[0].message.content);
      products = allProducts.filter(p => names.includes(p.name));
      explanation = 'AI-powered recommendations based on your activity.';
    } catch (e) {
      products = await db.all('SELECT * FROM products');
      explanation = 'Popular products for new users.';
    }
  }
  res.json({ products, explanation });
});

app.post('/feedback', authenticateToken, async (req, res) => {
  const { product, category } = req.body;
  // Update user_pref
  const pref = await db.get('SELECT * FROM user_pref WHERE user_id = ? AND category = ?', [req.user.id, category]);
  if (pref) {
    await db.run('UPDATE user_pref SET score = score + 1 WHERE user_id = ? AND category = ?', [req.user.id, category]);
  } else {
    await db.run('INSERT INTO user_pref (user_id, category, score) VALUES (?, ?, 1)', [req.user.id, category]);
  }
  // Log activity
  await db.run('INSERT INTO user_activity (user_id, product, category, timestamp) VALUES (?, ?, ?, ?)', [req.user.id, product, category, new Date().toISOString()]);
  res.json({ success: true });
});

app.post('/chat', authenticateToken, async (req, res) => {
  console.log('Received chat request');
  const { message } = req.body;
  try {
    const prompt = `You are FreshBot, a friendly, expert grocery shopping assistant for FreshMart.\n\nAlways greet the user by name if possible, use a warm and conversational tone, and keep answers concise and helpful.\n\nFormat your answers with clear bullet points, short paragraphs, and use markdown for lists or highlights if appropriate.\n\nIf the user asks for product suggestions, recommend popular or trending items from FreshMart.\n\nUser: ${message}`;
    const reply = await geminiChat(prompt);
    res.json({ reply });
  } catch (err) {
    console.error('Gemini API error:', err.message || err);
    res.status(500).json({ error: 'Gemini error', details: err.message || err });
  }
});


// Product Reviews Endpoints
app.get('/reviews/:productId', authenticateToken, async (req, res) => {
  const productId = req.params.productId;
  const reviews = await db.all(
    `SELECT r.*, u.email FROM product_reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = ? ORDER BY r.timestamp DESC`,
    [productId]
  );
  res.json(reviews);
});

app.post('/reviews/:productId', authenticateToken, async (req, res) => {
  const productId = req.params.productId;
  const { rating, review } = req.body;
  if (!rating || !review) return res.status(400).json({ error: 'Rating and review required' });
  await db.run(
    `INSERT INTO product_reviews (product_id, user_id, rating, review, timestamp) VALUES (?, ?, ?, ?, ?)`,
    [productId, req.user.id, rating, review, new Date().toISOString()]
  );
  res.json({ success: true });
});

// Enhanced admin stats: user, sales, product analytics
app.get('/admin/stats', authenticateToken, async (req, res) => {
  if (!req.user.role || (req.user.role !== 'admin' && req.user.role !== 'manager')) return res.status(403).json({ error: 'Forbidden' });
  const total = (await db.get('SELECT COUNT(*) as cnt FROM user_activity')).cnt;
  const topCat = await db.get('SELECT category, COUNT(*) as cnt FROM user_activity GROUP BY category ORDER BY cnt DESC LIMIT 1');
  const topProd = await db.get('SELECT product, COUNT(*) as cnt FROM user_activity GROUP BY product ORDER BY cnt DESC LIMIT 1');
  const topUsers = await db.all('SELECT u.email, COUNT(*) as cnt FROM user_activity a JOIN users u ON a.user_id = u.id GROUP BY a.user_id ORDER BY cnt DESC LIMIT 5');
  const salesByCategory = await db.all('SELECT p.category, SUM(oi.quantity) as sold FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.category ORDER BY sold DESC');
  const productPopularity = await db.all('SELECT p.name, SUM(oi.quantity) as sold FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY oi.product_id ORDER BY sold DESC LIMIT 10');
  res.json({
    totalClicks: total,
    topCategory: topCat ? topCat.category : null,
    topProduct: topProd ? topProd.product : null,
    topUsers,
    salesByCategory,
    productPopularity
  });
});

// Bundle suggestion: return 3 random products from different categories
// Smarter bundle: explain logic
app.get('/bundle', authenticateToken, async (req, res) => {
  // Placeholder: In future, use AI or frequently bought together
  const products = await db.all('SELECT * FROM products');
  const categories = [...new Set(products.map(p => p.category))];
  const bundle = [];
  while (bundle.length < 3 && categories.length > 0) {
    const catIdx = Math.floor(Math.random() * categories.length);
    const cat = categories.splice(catIdx, 1)[0];
    const catProducts = products.filter(p => p.category === cat);
    if (catProducts.length > 0) {
      bundle.push(catProducts[Math.floor(Math.random() * catProducts.length)]);
    }
  }
  const explanation = 'A mix of products from different categories for variety.';
  res.json({ bundle, explanation });
});

// Secure, role-based promote endpoint (admin only)
app.post('/promote-role', authenticateToken, async (req, res) => {
  if (!req.user.role || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { email, role } = req.body;
  if (!email || !role || !['admin','manager','customer'].includes(role)) return res.status(400).json({ error: 'Email and valid role required' });
  const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
  if (!user) return res.status(404).json({ error: 'User not found' });
  await db.run('UPDATE users SET role = ? WHERE email = ?', [role, email]);
  res.json({ success: true, message: `${email} promoted to ${role}.` });
});

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`FreshMart backend running on port ${PORT}`);
  });
});
