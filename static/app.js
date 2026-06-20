// Global state
let state = {
  user: null,
  products: [],
  cart: [],
  orders: [],
  page: 'products',
  showAuth: false,
  authMode: 'login',
  message: ''
};

// Initialize app
async function init() {
  await checkAuth();
  await loadProducts();
  renderApp();
}

// Check authentication
async function checkAuth() {
  try {
    const res = await fetch('/api/user');
    if (res.ok) {
      state.user = await res.json();
    }
  } catch (err) {
    console.log('Not authenticated');
  }
}

// Load products
async function loadProducts() {
  try {
    const res = await fetch('/api/products');
    if (res.ok) {
      state.products = await res.json();
    }
  } catch (err) {
    console.error('Failed to load products:', err);
  }
}

// Load orders
async function loadOrders() {
  try {
    const res = await fetch('/api/orders');
    if (res.ok) {
      state.orders = await res.json();
    }
  } catch (err) {
    console.error('Failed to load orders:', err);
  }
}

// Auth handler
async function handleAuth(e) {
  e.preventDefault();
  const form = new FormData(e.target);
  const endpoint = state.authMode === 'login' ? '/api/login' : '/api/register';
  
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: form.get('username'),
        email: form.get('email'),
        password: form.get('password')
      })
    });

    const data = await res.json();
    if (res.ok) {
      state.user = data.user;
      state.showAuth = false;
      state.page = 'products';
      state.message = `${state.authMode === 'login' ? 'Logged in' : 'Registered'} successfully!`;
      setTimeout(() => { state.message = ''; renderApp(); }, 3000);
    } else {
      state.message = data.error || 'Authentication failed';
    }
  } catch (err) {
    state.message = 'Error: ' + err.message;
  }
  renderApp();
}

// Logout
async function handleLogout() {
  try {
    await fetch('/api/logout', { method: 'POST' });
    state.user = null;
    state.cart = [];
    state.page = 'products';
    renderApp();
  } catch (err) {
    console.error(err);
  }
}

// Cart functions
function addToCart(product) {
  const existing = state.cart.find(item => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ ...product, quantity: 1 });
  }
  renderApp();
}

function updateQuantity(productId, quantity) {
  if (quantity <= 0) {
    state.cart = state.cart.filter(item => item.id !== productId);
  } else {
    const item = state.cart.find(item => item.id === productId);
    if (item) item.quantity = quantity;
  }
  renderApp();
}

// Checkout
async function handleCheckout() {
  if (!state.user) {
    state.showAuth = true;
    renderApp();
    return;
  }

  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: state.cart })
    });

    const data = await res.json();
    if (res.ok) {
      const total = data.order.total.toFixed(2);
      state.message = `Order placed! Total: $${total}`;
      state.cart = [];
      await loadOrders();
      setTimeout(() => { state.message = ''; renderApp(); }, 3000);
    } else {
      state.message = data.error || 'Checkout failed';
    }
  } catch (err) {
    state.message = 'Error: ' + err.message;
  }
  renderApp();
}

// Calculate cart total
function getCartTotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Render the app
function renderApp() {
  const root = document.getElementById('root');
  
  // Header
  let headerHtml = `
    <header class="site-header">
      <div class="container" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1>Python Ecommerce</h1>
          <p>Shop the latest tech products</p>
        </div>
        <div style="display: flex; gap: 1rem; align-items: center;">
  `;

  if (state.user) {
    headerHtml += `
      <span style="font-weight: 600;">Welcome, ${state.user.username}!</span>
      <button class="btn-secondary" onclick="goToOrders()">Orders</button>
      <button class="btn-secondary" onclick="handleLogout()">Logout</button>
    `;
  } else {
    headerHtml += `
      <button class="btn-primary" onclick="openAuth()">Login</button>
    `;
  }

  headerHtml += `</div></div></header>`;

  // Auth Modal
  let authHtml = '';
  if (state.showAuth) {
    authHtml = `
      <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
        <div style="background-color: white; padding: 2rem; border-radius: 1rem; width: 100%; max-width: 400px;">
          <h2>${state.authMode === 'login' ? 'Login' : 'Register'}</h2>
          <form onsubmit="handleAuth(event)">
            <input type="text" name="username" placeholder="Username" required style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem;" />
            ${state.authMode === 'register' ? '<input type="email" name="email" placeholder="Email" required style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem;" />' : ''}
            <input type="password" name="password" placeholder="Password" required style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem;" />
            <button type="submit" class="btn-primary" style="width: 100%; margin-bottom: 0.5rem;">${state.authMode === 'login' ? 'Login' : 'Register'}</button>
            <button type="button" class="btn-secondary" onclick="toggleAuthMode()" style="width: 100%; margin-bottom: 0.5rem;">${state.authMode === 'login' ? 'Need an account?' : 'Already have an account?'}</button>
            <button type="button" class="btn-secondary" onclick="closeAuth()" style="width: 100%;">Close</button>
          </form>
        </div>
      </div>
    `;
  }

  // Message
  let messageHtml = '';
  if (state.message) {
    const isError = state.message.includes('Error');
    const bgColor = isError ? '#fee2e2' : '#dcfce7';
    const color = isError ? '#dc2626' : '#16a34a';
    messageHtml = `<div style="background-color: ${bgColor}; color: ${color}; padding: 1rem; text-align: center; font-weight: 600;">${state.message}</div>`;
  }

  // Main content
  let mainHtml = '<main class="container">';

  if (state.page === 'products') {
    // Products section
    let productsHtml = `
      <section class="products-section">
        <div class="section-header">
          <h2>Products</h2>
          <p>Browse and add items to your cart</p>
        </div>
        <div class="product-grid">
    `;

    state.products.forEach(product => {
      productsHtml += `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" />
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="product-details">
            <span class="product-price">$${product.price.toFixed(2)}</span>
            <button class="btn-primary" onclick="addToCart({id: ${product.id}, name: '${product.name}', price: ${product.price}})">Add to cart</button>
          </div>
        </article>
      `;
    });

    productsHtml += '</div></section>';

    // Cart panel
    const total = getCartTotal();
    let cartHtml = `
      <aside class="cart-panel">
        <div class="section-header"><h2>Your Cart</h2></div>
        <div class="cart-items">
    `;

    if (state.cart.length === 0) {
      cartHtml += '<p style="color: #6b7280; text-align: center;">Your cart is empty</p>';
    } else {
      state.cart.forEach(item => {
        cartHtml += `
          <article class="cart-item">
            <div>
              <h4>${item.name}</h4>
              <span>$${item.price.toFixed(2)} x ${item.quantity}</span>
            </div>
            <div class="cart-item-footer">
              <button class="btn-secondary" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
              <button class="btn-secondary" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
              <button class="btn-secondary" onclick="updateQuantity(${item.id}, 0)">Remove</button>
            </div>
          </article>
        `;
      });
    }

    cartHtml += `
      </div>
      <div class="cart-summary">
        <div>
          <span>Subtotal:</span>
          <span>$${total.toFixed(2)}</span>
        </div>
        <button class="btn-primary" onclick="handleCheckout()" ${state.cart.length === 0 ? 'disabled' : ''} style="width: 100%; cursor: ${state.cart.length === 0 ? 'not-allowed' : 'pointer'};">
          ${state.user ? 'Checkout' : 'Login to Checkout'}
        </button>
      </div>
      </aside>
    `;

    mainHtml += productsHtml + cartHtml;
  } else if (state.page === 'orders') {
    // Orders section
    let ordersHtml = `
      <section class="products-section">
        <div class="section-header">
          <h2>Your Orders</h2>
          <button class="btn-secondary" onclick="goToProducts()">Back to Shop</button>
        </div>
    `;

    if (state.orders.length === 0) {
      ordersHtml += '<p style="text-align: center; color: #6b7280;">No orders yet</p>';
    } else {
      ordersHtml += '<div style="display: grid; gap: 1rem;">';
      state.orders.forEach(order => {
        const date = new Date(order.created_at).toLocaleDateString();
        ordersHtml += `
          <div style="padding: 1rem; background-color: #f8fafc; border-radius: 0.5rem; border: 1px solid #e5e7eb;">
            <h4>Order #${order.id}</h4>
            <p>Items: ${order.items} | Total: $${order.total.toFixed(2)}</p>
            <small style="color: #6b7280;">${date}</small>
          </div>
        `;
      });
      ordersHtml += '</div>';
    }

    ordersHtml += '</section>';
    mainHtml += ordersHtml;
  }

  mainHtml += '</main>';

  // Combine and render
  root.innerHTML = headerHtml + authHtml + messageHtml + mainHtml;
}

// Helper functions
function openAuth() {
  state.showAuth = true;
  state.authMode = 'login';
  renderApp();
}

function closeAuth() {
  state.showAuth = false;
  renderApp();
}

function toggleAuthMode() {
  state.authMode = state.authMode === 'login' ? 'register' : 'login';
  renderApp();
}

function goToProducts() {
  state.page = 'products';
  renderApp();
}

async function goToOrders() {
  state.page = 'orders';
  await loadOrders();
  renderApp();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
