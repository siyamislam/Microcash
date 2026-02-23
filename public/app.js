import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const productGrid = document.getElementById('product-grid');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const checkoutSection = document.getElementById('checkout');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const message = document.getElementById('message');

const setMessage = (text, ok = true) => {
  message.textContent = text;
  message.style.color = ok ? '#8df6b3' : '#ff9aa4';
};

const refreshCart = async () => {
  const response = await fetch('/api/cart');
  const cart = await response.json();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = String(count);

  if (!cart.length) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    cartTotal.textContent = '';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) =>
        `<p>${item.product.name} × ${item.qty} <strong>$${item.product.price * item.qty}</strong></p>`
    )
    .join('');

  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  cartTotal.textContent = `Total: $${total}`;
};

const addToCart = async (productId) => {
  const response = await fetch('/api/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, qty: 1 })
  });

  if (!response.ok) {
    setMessage('Could not add this item.', false);
    return;
  }

  await refreshCart();
  setMessage('Added to cart ✨');
};

const loadProducts = async () => {
  const response = await fetch('/api/products');
  const products = await response.json();

  productGrid.innerHTML = products
    .map(
      (product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" />
        <h4>${product.name}</h4>
        <p>${product.description}</p>
        <p class="price">$${product.price}</p>
        <button data-id="${product.id}">Add to Cart</button>
      </article>
    `
    )
    .join('');

  productGrid.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => addToCart(Number(button.dataset.id)));
  });
};

cartBtn.addEventListener('click', async () => {
  checkoutSection.classList.toggle('hidden');
  await refreshCart();
});

checkoutBtn.addEventListener('click', async () => {
  const response = await fetch('/api/checkout', { method: 'POST' });

  if (!response.ok) {
    setMessage('Your cart is empty.', false);
    return;
  }

  const { order } = await response.json();
  setMessage(`Order ${order.orderId} confirmed. Eid Mubarak!`);
  await refreshCart();
});

const setup3DScene = () => {
  const container = document.getElementById('three-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0.2, 6);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, Math.max(window.innerHeight * 0.7, 450));
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const spotLight = new THREE.SpotLight(0x66d7ff, 1.8, 20, 0.5, 0.6);
  spotLight.position.set(5, 8, 6);
  scene.add(spotLight);

  const mannequinGroup = new THREE.Group();
  const torso = new THREE.CylinderGeometry(0.8, 1, 2.2, 24);
  const fabric = new THREE.MeshStandardMaterial({ color: 0x3c2575, metalness: 0.15, roughness: 0.35 });
  const torsoMesh = new THREE.Mesh(torso, fabric);
  mannequinGroup.add(torsoMesh);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.5, 20), fabric);
  neck.position.y = 1.3;
  mannequinGroup.add(neck);

  const moon = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.08, 16, 120, 5.4),
    new THREE.MeshStandardMaterial({ color: 0xf7d97d, emissive: 0x8a6d18, emissiveIntensity: 0.5 })
  );
  moon.rotation.set(0.2, 0.3, 0.3);
  scene.add(moon);

  scene.add(mannequinGroup);

  const stars = new THREE.Group();
  for (let i = 0; i < 80; i += 1) {
    const star = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x6ee7ff : 0xffffff })
    );
    star.position.set((Math.random() - 0.5) * 12, Math.random() * 6 - 1.5, (Math.random() - 0.5) * 8);
    stars.add(star);
  }
  scene.add(stars);

  const animate = () => {
    mannequinGroup.rotation.y += 0.008;
    mannequinGroup.position.y = Math.sin(Date.now() * 0.0018) * 0.12;
    moon.rotation.y -= 0.002;
    stars.rotation.y += 0.0008;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, Math.max(window.innerHeight * 0.7, 450));
  });
};

await loadProducts();
await refreshCart();
setup3DScene();
