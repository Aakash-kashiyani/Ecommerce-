// Using React without JSX - no Babel needed
const { useState, useEffect } = React;
const h = React.createElement;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState('products');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  useEffect(() => {
    checkAuth();
    loadProducts();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/user');
      if (res.ok) {
        setUser(await res.json());
      }
    } catch (err) {
      console.log('Not authenticated');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const res = await fetch('/api/products');
      setProducts(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        setOrders(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const endpoint = authMode === 'login' ? '/api/login' : '/api/register';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.get('username'),
          email: formData.get('email'),
          password: formData.get('password')
        })
      });

      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setShowAuth(false);
        setPage('products');
        setMessage(`${authMode === 'login' ? 'Logged in' : 'Registered'} successfully!`);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Authentication failed');
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
      setUser(null);
      setCart([]);
      setPage('products');
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.id !== productId));
    } else {
      setCart(cart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart })
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(`Order placed! Total: $${data.order.total.toFixed(2)}`);
        setCart([]);
        loadOrders();
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Checkout failed');
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading) return <div className="container" style={{ textAlign: 'center', paddingTop: '2rem' }}>Loading...</div>;

  return (
    <div className="app">
      <header className="site-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Python Ecommerce</h1>
            <p>Shop the latest tech products</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {user ? (
              <>
                <span style={{ fontWeight: 600 }}>Welcome, {user.username}!</span>
                <button className="btn-secondary" onClick={() => { setPage('orders'); loadOrders(); }}>Orders</button>
                <button className="btn-secondary" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <button className="btn-primary" onClick={() => { setShowAuth(true); setAuthMode('login'); }}>Login</button>
            )}
          </div>
        </div>
      </header>

      {showAuth && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', width: '100%', maxWidth: '400px' }}>
            <h2>{authMode === 'login' ? 'Login' : 'Register'}</h2>
            <form onSubmit={handleAuth}>
              <input type="text" name="username" placeholder="Username" required style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} />
              {authMode === 'register' && (
                <input type="email" name="email" placeholder="Email" required style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} />
              )}
              <input type="password" name="password" placeholder="Password" required style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} />
              <button type="submit" className="btn-primary" style={{ width: '100%', marginBottom: '0.5rem' }}>
                {authMode === 'login' ? 'Login' : 'Register'}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} style={{ width: '100%', marginBottom: '0.5rem' }}>
                {authMode === 'login' ? 'Need an account?' : 'Already have an account?'}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setShowAuth(false)} style={{ width: '100%' }}>Close</button>
            </form>
          </div>
        </div>
      )}

      {message && (
        <div style={{ backgroundColor: message.includes('Error') ? '#fee2e2' : '#dcfce7', color: message.includes('Error') ? '#dc2626' : '#16a34a', padding: '1rem', textAlign: 'center', fontWeight: 600 }}>
          {message}
        </div>
      )}

      <main className="container">
        {page === 'products' ? (
          <>
            <section className="products-section">
              <div className="section-header">
                <h2>Products</h2>
                <p>Browse and add items to your cart</p>
              </div>
              <div className="product-grid">
                {products.map(product => (
                  <article key={product.id} className="product-card">
                    <img src={product.image} alt={product.name} />
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <div className="product-details">
                      <span className="product-price">${product.price.toFixed(2)}</span>
                      <button className="btn-primary" onClick={() => addToCart(product)}>Add to cart</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <aside className="cart-panel">
              <div className="section-header">
                <h2>Your Cart</h2>
              </div>
              <div className="cart-items">
                {cart.length === 0 ? (
                  <p style={{ color: '#6b7280', textAlign: 'center' }}>Your cart is empty</p>
                ) : (
                  cart.map(item => (
                    <article key={item.id} className="cart-item">
                      <div>
                        <h4>{item.name}</h4>
                        <span>${item.price.toFixed(2)} x {item.quantity}</span>
                      </div>
                      <div className="cart-item-footer">
                        <button className="btn-secondary" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                        <button className="btn-secondary" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                        <button className="btn-secondary" onClick={() => updateQuantity(item.id, 0)}>Remove</button>
                      </div>
                    </article>
                  ))
                )}
              </div>
              <div className="cart-summary">
                <div>
                  <span>Subtotal:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <button className="btn-primary" onClick={handleCheckout} disabled={cart.length === 0} style={{ width: '100%', cursor: cart.length === 0 ? 'not-allowed' : 'pointer' }}>
                  {user ? 'Checkout' : 'Login to Checkout'}
                </button>
              </div>
            </aside>
          </>
        ) : (
          <section className="products-section">
            <div className="section-header">
              <h2>Your Orders</h2>
              <button className="btn-secondary" onClick={() => setPage('products')}>Back to Shop</button>
            </div>
            {orders.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280' }}>No orders yet</p>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {orders.map(order => (
                  <div key={order.id} style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
                    <h4>Order #{order.id}</h4>
                    <p>Items: {order.items} | Total: ${order.total.toFixed(2)}</p>
                    <small style={{ color: '#6b7280' }}>{new Date(order.created_at).toLocaleDateString()}</small>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

ReactDOM.render(<App />, document.getElementById('root'));
