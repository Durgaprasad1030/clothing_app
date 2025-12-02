import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { StoreProvider, useAuth, useCart } from './context/Store';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import './styles/global.css';
import axios from 'axios';

// --- Navbar ---
const Navbar = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const count = items.reduce((acc, item) => acc + (parseInt(item.quantity) || 0), 0);

  return (
    <nav className="navbar">
      <Link to="/" className="brand">BRAND.</Link>
      <div>
        <Link to="/products">Shop</Link>
        <Link to="/cart">Cart ({count})</Link>
        {user ? (
          <>
            <Link to="/orders">My Orders</Link>
            <span style={{marginLeft: '20px', cursor: 'pointer', fontSize: '0.9rem'}} onClick={logout}>Logout</span>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

// --- NEW HOME PAGE ---
const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <div className="hero">
        <div className="container">
          <h1>New Season Arrivals</h1>
          <p>Discover the latest trends in fashion. Premium quality, sustainable materials, and timeless designs.</p>
          <Link to="/products" className="btn btn-accent" style={{fontSize: '1.1rem', padding: '15px 30px'}}>SHOP COLLECTION</Link>
        </div>
      </div>

      {/* Featured Categories */}
      <div className="container">
        <h2 className="section-title">Shop by Category</h2>
        <div className="categories">
          <Link to="/products?category=Men" className="category-card">
            <img src="https://images.unsplash.com/photo-1617137968427-b2e4231d7a5d?auto=format&fit=crop&w=800&q=80" alt="Men" />
            <div className="category-overlay">
              <span className="category-btn">MEN</span>
            </div>
          </Link>
          <Link to="/products?category=Women" className="category-card">
            <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80" alt="Women" />
            <div className="category-overlay">
              <span className="category-btn">WOMEN</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Features Info */}
      <div className="features">
        <div className="feature-item">
          <h4>Free Shipping</h4>
          <p>On all orders over $100</p>
        </div>
        <div className="feature-item">
          <h4>Secure Payment</h4>
          <p>100% secure payment</p>
        </div>
        <div className="feature-item">
          <h4>30 Day Returns</h4>
          <p>If you're not satisfied, return it.</p>
        </div>
        <div className="feature-item">
          <h4>24/7 Support</h4>
          <p>Dedicated support anytime</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <h3>BRAND.</h3>
          <p>Fashion that speaks to your style.</p>
          <div style={{marginTop: '20px'}}>
            <span style={{margin: '0 10px'}}>Instagram</span>
            <span style={{margin: '0 10px'}}>Facebook</span>
            <span style={{margin: '0 10px'}}>Twitter</span>
          </div>
          <p style={{marginTop: '40px', fontSize: '0.8rem'}}>&copy; 2024 Brand Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

// --- Pages ---
const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, user } = useAuth();
  const navigate = useNavigate();
  
  if (user) return <Navigate to="/" replace />;
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      alert('Login failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="form-box">
      <h2 style={{textAlign: 'center', marginBottom: '30px'}}>Login</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group"><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
        <div className="form-group"><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/></div>
        <button className="btn btn-accent" style={{width: '100%'}}>Sign In</button>
      </form>
      <p style={{marginTop: '20px', textAlign: 'center', fontSize: '0.9rem'}}>Don't have an account? <Link to="/register" style={{color: 'var(--accent)'}}>Register here</Link></p>
    </div>
  );
};

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, user } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://clothing-backend-bo25.onrender.com/api/auth/register', { name, email, password });
      await login(email, password);
      alert('Registration successful!');
      navigate('/', { replace: true });
    } catch (err) {
      alert('Registration failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="form-box">
      <h2 style={{textAlign: 'center', marginBottom: '30px'}}>Create Account</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group"><input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} required /></div>
        <div className="form-group"><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
        <div className="form-group"><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required minLength="6"/></div>
        <button className="btn btn-accent" style={{width: '100%'}}>Register</button>
      </form>
      <p style={{marginTop: '20px', textAlign: 'center', fontSize: '0.9rem'}}>Already have an account? <Link to="/login" style={{color: 'var(--accent)'}}>Login here</Link></p>
    </div>
  );
};

const CartPage = () => {
  const { items, removeFromCart } = useCart(); 
  const total = items.reduce((acc, item) => acc + ((item.priceAtTime || item.product?.price || 0) * item.quantity), 0);

  return (
    <div className="container">
      <h2 className="section-title">Shopping Cart</h2>
      {items.length === 0 ? <p style={{textAlign: 'center'}}>Your cart is currently empty.</p> : (
        <>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Size</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td>{item.name || item.product?.name || "Unknown Product"}</td>
                  <td>{item.size}</td>
                  <td>{item.quantity}</td>
                  <td>${((item.priceAtTime || item.product?.price || 0) * item.quantity).toFixed(2)}</td>
                  <td>
                    <button 
                      className="btn" 
                      style={{background: '#ff4444', padding: '5px 10px', fontSize: '0.8rem'}}
                      onClick={() => removeFromCart(item)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 style={{marginTop: '20px', textAlign: 'right'}}>Total: ${total.toFixed(2)}</h3>
          <div style={{textAlign: 'right', marginTop: '20px'}}>
            <Link to="/checkout" className="btn btn-accent">Proceed to Checkout</Link>
          </div>
        </>
      )}
    </div>
  );
};

const CheckoutPage = () => {
  const { user } = useAuth();
  const [orderId, setOrderId] = useState(null);

  if (!user) return <Navigate to="/login" />;

  const handleCheckout = async () => {
    try {
      const { data } = await axios.post('https://clothing-backend-bo25.onrender.com/api/orders/checkout');
      setOrderId(data._id);
    } catch (err) { alert('Checkout failed'); }
  };

  if (orderId) return <div className="container" style={{textAlign: 'center', padding: '50px'}}><h2>Success! Order #{orderId} placed.</h2><p>Check your email for confirmation.</p></div>;

  return (
    <div className="container">
      <h2 className="section-title">Checkout</h2>
      <div className="form-box" style={{margin: '0 auto'}}>
        <p style={{marginBottom: '20px'}}><strong>Shipping to:</strong> {user.email} (Mock Address)</p>
        <button onClick={handleCheckout} className="btn btn-accent" style={{width: '100%'}}>Confirm & Pay</button>
      </div>
    </div>
  );
};

const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      axios.get('https://clothing-backend-bo25.onrender.com/api/orders/my')
        .then(res => setOrders(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (!user) return <Navigate to="/login" />;
  if (loading) return <div className="container">Loading orders...</div>;

  return (
    <div className="container">
      <h2 className="section-title">My Orders</h2>
      {orders.length === 0 ? <p style={{textAlign: 'center'}}>No past orders found.</p> : (
        orders.map(order => (
          <div key={order._id} style={{border: '1px solid #ddd', padding: '20px', marginBottom: '20px', borderRadius: '8px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '15px'}}>
              <strong>#{order._id.substring(0, 8)}...</strong>
              <span style={{color: 'green', fontWeight: 'bold'}}>{order.status}</span>
              <strong>${order.totalPrice}</strong>
              <span style={{color: '#888'}}>{new Date(order.createdAt).toLocaleDateString()}</span>
            </div>
            <table>
              <thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead>
              <tbody>
                {order.items.map((item, i) => (
                  <tr key={i}>
                    <td>{item.nameSnapshot}</td>
                    <td>{item.size}</td>
                    <td>{item.quantity}</td>
                    <td>${item.priceSnapshot}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
};

const App = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
};

export default App;