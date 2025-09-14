import React, { useEffect, useState, useContext } from 'react';
import '../../Styles/adminproducts.css';
import AdminConfirmBox from './AdminConfirmBox';
import AdminModalForm from './AdminModalForm';
import { AuthContext } from '../../AuthContext';

const AdminProducts = () => {
  const { axiosInstance } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    offer: '',
    variants: [],
    images: []
  });
  const [productToEditId, setProductToEditId] = useState(null);
const API_BASE = 'http://localhost:8000';

  const fetchProducts = async () => {
    try {
      const res = await axiosInstance.get('/admin/products');
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching products:', err);
      setProducts([]);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [axiosInstance]);

  const handleSearch = async () => {
    try {
      const res = await axiosInstance.get(`/product?search=${search}`);
      setProducts(res.data.products || []);
    } catch (err) {
      console.error('Search error:', err);
      setProducts([]);
    }
  };

  const promptDelete = (id) => {
    setProductToDelete(id);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await axiosInstance.delete(`/admin/products/${productToDelete}`);
      setProductToDelete(null);
      setShowConfirm(false);
      fetchProducts();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const cancelDelete = () => {
    setShowConfirm(false);
    setProductToDelete(null);
  };

  const openCreateModal = () => {
    setForm({
      title: '',
      description: '',
      category: '',
      offer: '',
      variants: [{ size: { code: '', width: '', height: '' }, price: '', stock: '' }],
      images: []
    });
    setModalMode('create');
    setModalVisible(true);
  };

  const openEditModal = (product) => {
    const variants = product.variants || [];
    setForm({
      title: product.title,
      description: product.description,
      category: product.category,
      offer: product.offer,
      variants: variants,
      images: []
    });
    setProductToEditId(product._id);
    setModalMode('edit');
    setModalVisible(true);
  };

  // Main handler for creating/updating product data
  const handleFormSubmit = async () => {
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('offer', form.offer);
      fd.append('variants', JSON.stringify(form.variants));

      const url = modalMode === 'create' ? '/admin/products' : `/admin/products/${productToEditId}`;
      const method = modalMode === 'create' ? 'post' : 'put';
      
      let res;
      if (modalMode === 'create') {
        // For new products, images are sent with the main form
        form.images.forEach(file => {
          fd.append('images', file);
        });
        res = await axiosInstance.post(url, fd);
      } else {
        // For updates, images are handled separately
        res = await axiosInstance.put(url, fd);
      }

      console.log('Submission success:', res.data);
      setModalVisible(false);
      setProductToEditId(null);
      fetchProducts();
    } catch (err) {
      console.error('Error during form submit:', err);
      alert(`Submission failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // New handler for image updates
  const handleImageSubmit = async (images) => {
    try {
      const fd = new FormData();
      images.forEach(file => {
        fd.append('images', file);
      });

      const url = `/admin/products/${productToEditId}/images`;
      const res = await axiosInstance.post(url, fd);
      
      console.log('Image upload success:', res.data);
      alert('Images updated successfully!');
      fetchProducts(); // Refresh products to show new images
      setForm(prev => ({ ...prev, images: [] })); // Clear the file input
    } catch (err) {
      console.error('Error during image upload:', err);
      alert(`Image upload failed: ${err.response?.data?.message || err.message}`);
    }
  };


  return (
    <div className="admin-products-container">
      <h1 className="admin-products-header">Manage Products</h1>
      <div className="admin-products-search">
        <input type="text" placeholder="Search by ID or Name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button onClick={handleSearch}>Search</button>
        <button onClick={openCreateModal}>+ Add Product</button>
      </div>
      <div className="admin-products-list">
        {products.length > 0 ? (
          products.map(product => (
            <div key={product._id} className="admin-product-card">
              <h3>{product.title}</h3>
              <img src={product.images?.length ? `${API_BASE}${product.images[0]}` : '/placeholder.png'} alt={product.title} />
              <p>Category: {product.category}</p>
              <p>Offer: {product.offer}%</p>
              <p>
                Variants: {product.variants && product.variants.length > 0 ?
                  product.variants.map(v => `${v.size.code} (₹${v.price}, Stock: ${v.stock})`).join(', ') : 'N/A'
                }
              </p>
              <button onClick={() => promptDelete(product._id)}>Delete</button>
              <button onClick={() => openEditModal(product)}>Update</button>
            </div>
          ))
        ) : (
          <p>Failed to load products or no products found.</p>
        )}
      </div>
      {showConfirm && (
        <AdminConfirmBox message="Are you sure you want to delete this product?" onConfirm={confirmDelete} onCancel={cancelDelete} />
      )}
      {modalVisible && (
        <AdminModalForm
          isOpen={modalVisible}
          onClose={() => setModalVisible(false)}
          onSubmit={handleFormSubmit}
          onImageSubmit={handleImageSubmit}
          formData={form}
          setFormData={setForm}
          isUpdate={modalMode === 'edit'}
        />
      )}
    </div>
  );
};

export default AdminProducts;