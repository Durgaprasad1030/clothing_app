import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/Store';

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    axios.get(`https://clothing-backend-bo25.onrender.com/api/products/${id}`).then(res => setProduct(res.data));
  }, [id]);

  if (!product) return <div>Loading...</div>;

  return (
    <div className="container" style={{ display: 'flex', gap: '40px', marginTop: '40px' }}>
      <img src={product.imageUrl} alt={product.name} style={{ width: '400px', height: '500px', objectFit: 'contain' }} />
      <div>
        <h1>{product.name}</h1>
        <h3>${product.price}</h3>
        <p>{product.description}</p>
        
        <div style={{ margin: '20px 0' }}>
          <strong>Select Size:</strong>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            {product.sizes.map(s => (
              <button 
                key={s} 
                className={`btn ${size === s ? 'btn-accent' : ''}`}
                style={{ background: size === s ? 'var(--accent)' : '#eee', color: size === s ? 'white' : 'black' }}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button 
          className="btn btn-accent" 
          disabled={!size}
          onClick={() => {
            addToCart(product, size, 1);
            alert('Added to cart!');
          }}
        >
          {size ? 'Add to Cart' : 'Select a Size'}
        </button>
      </div>
    </div>
  );
};

export default ProductDetailPage;