import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', size: '', minPrice: '', maxPrice: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [seeding, setSeeding] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({ page, limit: 12, ...filters });
      const { data } = await axios.get(`https://clothing-backend-bo25.onrender.com/api/products?${params}`);
      setProducts(data.products);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Is the backend server running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line
  }, [filters, page]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const handleSeed = async () => {
    try {
      setSeeding(true);
      await axios.post('https://clothing-backend-bo25.onrender.com/api/products/seed');
      alert('Database seeded successfully! Refreshing...');
      fetchProducts();
    } catch (err) {
      alert('Failed to seed database: ' + err.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="container">
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h2>Shop Our Collection</h2>
      </div>
      
      <div className="filters">
        <input name="search" placeholder="Search..." onChange={handleFilterChange} />
        <select name="category" onChange={handleFilterChange}>
          <option value="">All Categories</option>
          <option value="Men">Men</option>
          <option value="Women">Women</option>
          {/* Kids Removed */}
        </select>
        <select name="size" onChange={handleFilterChange}>
          <option value="">All Sizes</option>
          <option value="S">S</option>
          <option value="M">M</option>
          <option value="L">L</option>
          <option value="XL">XL</option>
        </select>
        <input name="minPrice" type="number" placeholder="Min Price" onChange={handleFilterChange} />
        <input name="maxPrice" type="number" placeholder="Max Price" onChange={handleFilterChange} />
      </div>

      {loading ? (
        <div style={{textAlign: 'center', padding: '50px'}}>Loading products...</div>
      ) : error ? (
        <div style={{textAlign: 'center', padding: '50px', color: 'red'}}>
          <p>{error}</p>
          <p>Make sure you started the backend with <code>npm run dev</code> in the backend folder.</p>
        </div>
      ) : products.length === 0 ? (
        <div style={{textAlign: 'center', padding: '50px'}}>
          <h3>No products found.</h3>
          <p>Your database seems empty or filters matched nothing.</p>
          <button 
            className="btn btn-accent" 
            onClick={handleSeed} 
            disabled={seeding}
            style={{marginTop: '10px'}}
          >
            {seeding ? 'Seeding...' : 'Click here to Seed Database'}
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map(p => (
            <div key={p._id} className="product-card">
              <img src={p.imageUrl} alt={p.name} />
              <h3>{p.name}</h3>
              <p>${p.price}</p>
              <Link to={`/products/${p._id}`} className="btn">View Details</Link>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button className="btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span style={{ margin: '0 10px' }}>Page {page} of {totalPages}</span>
          <button className="btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;