import React, { createContext, useReducer, useEffect, useContext } from 'react';
import axios from 'axios';

const API_URL = 'https://clothing-backend-bo25.onrender.com/api';

const AuthContext = createContext();
const CartContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN': return { ...state, user: action.payload, token: action.payload.token };
    case 'LOGOUT': return { ...state, user: null, token: null };
    default: return state;
  }
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART': return { ...state, items: action.payload };
    case 'ADD_LOCAL': 
      const existing = state.items.find(i => i.product === action.payload.product && i.size === action.payload.size);
      if (existing) {
        return { ...state, items: state.items.map(i => i === existing ? { ...i, quantity: i.quantity + action.payload.quantity } : i) };
      }
      return { ...state, items: [...state.items, action.payload] };
    // Updated Remove Logic
    case 'REMOVE_LOCAL':
      // Remove item based on matching ProductID AND Size
      return { 
        ...state, 
        items: state.items.filter(i => !(i.product === action.payload.product && i.size === action.payload.size)) 
      }; 
    default: return state;
  }
};

export const StoreProvider = ({ children }) => {
  const safeParse = (key) => {
    const item = localStorage.getItem(key);
    if (!item || item === "undefined" || item === "null") return null;
    try {
      return JSON.parse(item);
    } catch (e) {
      console.warn(`Corrupt data in localStorage for ${key}, clearing it.`);
      localStorage.removeItem(key);
      return null;
    }
  };

  const localToken = localStorage.getItem('token');
  const localUser = safeParse('user');
  const [authState, authDispatch] = useReducer(authReducer, { user: localUser, token: localToken });

  const localCart = safeParse('cartItems') || [];
  const [cartState, cartDispatch] = useReducer(cartReducer, { items: localCart });

  useEffect(() => {
    if (authState.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${authState.token}`;
      localStorage.setItem('token', authState.token);
      if (authState.user) localStorage.setItem('user', JSON.stringify(authState.user));
      else localStorage.removeItem('user');
      fetchBackendCart();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }, [authState.token, authState.user]);

  useEffect(() => {
    if (!authState.user) {
      localStorage.setItem('cartItems', JSON.stringify(cartState.items));
    }
  }, [cartState.items, authState.user]);

  const fetchBackendCart = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/cart`);
      cartDispatch({ type: 'SET_CART', payload: data });
    } catch (err) { console.error(err); }
  };

  const login = async (email, password) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    authDispatch({ type: 'LOGIN', payload: data });
    
    const guestItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    if (guestItems.length > 0) {
      const formatted = guestItems.map(i => ({ productId: i.product, size: i.size, quantity: i.quantity }));
      await axios.post(`${API_URL}/cart/merge`, { guestItems: formatted });
      localStorage.removeItem('cartItems'); 
      fetchBackendCart();
    }
  };

  const logout = () => {
    cartDispatch({ type: 'SET_CART', payload: [] });
    authDispatch({ type: 'LOGOUT' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cartItems'); 
    window.location.href = '/login'; 
  };

  const addToCart = async (product, size, quantity) => {
    if (authState.user) {
      await axios.post(`${API_URL}/cart`, { productId: product._id, size, quantity });
      fetchBackendCart();
    } else {
      cartDispatch({ type: 'ADD_LOCAL', payload: { 
        product: product._id, name: product.name, priceAtTime: product.price, imageUrl: product.imageUrl, size, quantity 
      }});
    }
  };

  // --- NEW REMOVE FUNCTION ---
  const removeFromCart = async (item) => {
    if (authState.user) {
      // Logged in: Delete by specific MongoDB Item ID (_id)
      if (item._id) {
        await axios.delete(`${API_URL}/cart/item/${item._id}`);
        fetchBackendCart();
      }
    } else {
      // Guest: Delete by Product ID + Size
      cartDispatch({ type: 'REMOVE_LOCAL', payload: item });
    }
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      <CartContext.Provider value={{ ...cartState, addToCart, removeFromCart }}>
        {children}
      </CartContext.Provider>
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export const useCart = () => useContext(CartContext);