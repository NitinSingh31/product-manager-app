import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentProductId, setCurrentProductId] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/products');
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Compute Stats
  const totalProducts = products.length;
  const totalValuation = products.reduce((sum, p) => sum + (p.price || 0), 0);
  const categoriesList = [...new Set(products.map((p) => p.category || 'General'))];
  const totalCategories = categoriesList.length;

  // Open Modal for Add
  const handleOpenAdd = () => {
    setModalMode('add');
    setCurrentProductId('');
    setName('');
    setPrice('');
    setDescription('');
    setCategory('General');
    setModalError('');
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (product) => {
    setModalMode('edit');
    setCurrentProductId(product._id);
    setName(product.name);
    setPrice(product.price);
    setDescription(product.description || '');
    setCategory(product.category || 'General');
    setModalError('');
    setIsModalOpen(true);
  };

  // Handle Form Submit (Add / Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!name || price === '') {
      setModalError('Product Name and Price are required.');
      return;
    }

    if (parseFloat(price) < 0) {
      setModalError('Price must be a positive number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        price: parseFloat(price),
        description,
        category: category.trim() || 'General',
      };

      if (modalMode === 'add') {
        const res = await api.post('/products', payload);
        setProducts([res.data.data, ...products]);
      } else {
        const res = await api.put(`/products/${currentProductId}`, payload);
        setProducts(products.map((p) => (p._id === currentProductId ? res.data.data : p)));
      }
      setIsModalOpen(false);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${productId}`);
        setProducts(products.filter((p) => p._id !== productId));
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed');
      }
    }
  };

  // Filter products by search and category selection
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory =
      selectedCategory === '' || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="main-content">
      {/* Stats Summary Panel */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-info">
            <h3>Total Products</h3>
            <p>{totalProducts}</p>
          </div>
          <div className="stat-icon stat-icon-products">
            📦
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-info">
            <h3>Inventory Value</h3>
            <p>${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div className="stat-icon stat-icon-valuation">
            💰
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-info">
            <h3>Unique Categories</h3>
            <p>{totalCategories}</p>
          </div>
          <div className="stat-icon stat-icon-categories">
            🏷️
          </div>
        </div>
      </div>

      {/* Dashboard Toolbar */}
      <div className="dashboard-actions">
        <div className="search-filter-box">
          <input
            id="search-input"
            type="text"
            className="form-input"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            id="category-filter"
            className="form-input"
            style={{ width: '160px' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categoriesList.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          id="add-product-btn"
          type="button"
          className="btn btn-primary"
          onClick={handleOpenAdd}
        >
          ➕ Add Product
        </button>
      </div>

      {/* Main Grid */}
      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      ) : error ? (
        <div className="alert alert-danger" style={{ textAlign: 'center' }}>
          {error}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginLeft: '1rem' }}
            onClick={fetchProducts}
          >
            Retry
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-state glass-panel">
          <div className="empty-state-icon">🔍</div>
          <h3 className="empty-state-title">No products found</h3>
          <p className="empty-state-subtitle">
            {products.length === 0
              ? "Start adding products to populate your inventory."
              : "Try adjusting your search terms or filters."}
          </p>
          {products.length === 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleOpenAdd}
            >
              Add First Product
            </button>
          )}
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div key={product._id} className="product-card glass-panel">
              <div className="product-card-body">
                <span className="product-category">{product.category || 'General'}</span>
                <h3 className="product-title">{product.name}</h3>
                <p className="product-description">{product.description || 'No description provided.'}</p>
                <div className="product-footer">
                  <span className="product-price">${product.price.toFixed(2)}</span>
                  <div className="product-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleOpenEdit(product)}
                      title="Edit Product"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(product._id)}
                      title="Delete Product"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3 className="modal-title">{modalMode === 'add' ? 'Add New Product' : 'Edit Product'}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setIsModalOpen(false)}
              >
                &times;
              </button>
            </div>

            {modalError && <div className="alert alert-danger">{modalError}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="modal-name">Product Name *</label>
                <input
                  id="modal-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Mechanical Keyboard"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="modal-price">Price ($) *</label>
                <input
                  id="modal-price"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  placeholder="e.g. 99.99"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="modal-category">Category</label>
                <input
                  id="modal-category"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Electronics, Office (Default: General)"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="modal-description">Description</label>
                <textarea
                  id="modal-description"
                  className="form-input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  placeholder="Briefly describe the product..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  id="modal-submit-btn"
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : modalMode === 'add' ? 'Add Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
