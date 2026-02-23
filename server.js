const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const products = [
  {
    id: 1,
    name: 'Emerald Eid Abaya',
    category: 'Women',
    price: 89,
    image: '/images/abaya.svg',
    description: 'Premium flowing abaya with hand-finished embroidery and satin lining.'
  },
  {
    id: 2,
    name: 'Royal Kurta Set',
    category: 'Men',
    price: 74,
    image: '/images/kurta.svg',
    description: 'Classic kurta with breathable cotton blend and subtle festive motif.'
  },
  {
    id: 3,
    name: 'Moonlight Kaftan',
    category: 'Women',
    price: 96,
    image: '/images/kaftan.svg',
    description: 'Elegant kaftan silhouette with shimmer accents for Eid night events.'
  },
  {
    id: 4,
    name: 'Noor Family Set',
    category: 'Kids',
    price: 59,
    image: '/images/kids.svg',
    description: 'Coordinated festive outfit set for little stars in your celebration.'
  }
];

const cart = [];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/cart', (req, res) => {
  res.json(cart);
});

app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body;
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const existing = cart.find((item) => item.product.id === productId);

  if (existing) {
    existing.qty += qty || 1;
  } else {
    cart.push({ product, qty: qty || 1 });
  }

  return res.status(201).json({ message: 'Added to cart', cart });
});

app.post('/api/checkout', (req, res) => {
  if (!cart.length) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const order = {
    orderId: `EID-${Date.now()}`,
    total,
    items: cart.map((item) => ({
      id: item.product.id,
      name: item.product.name,
      qty: item.qty,
      lineTotal: item.qty * item.product.price
    }))
  };

  cart.length = 0;
  return res.status(201).json({ message: 'Checkout completed', order });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Eid Fashion server running on http://localhost:${PORT}`);
});
