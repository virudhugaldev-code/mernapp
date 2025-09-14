import React,{useState,useEffect} from 'react';
import '../../Styles/adminmodalform.css';

const AdminModalForm = ({ isOpen, onClose, onSubmit, onImageSubmit, formData, setFormData, isUpdate }) => {
  if (!isOpen) return null;
 const [categories, setCategories] = useState([]);
 const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('http://localhost:8000/categories'); // adjust if needed
        const data = await res.json();
        setCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);
  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const res = await fetch('http://localhost:8000/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategory })
      });
      const data = await res.json();
      setCategories((prev) => [...prev, data]); // update UI
      setNewCategory('');
    } catch (err) {
      console.error('Error adding category:', err);
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await fetch(`http://localhost:8000/categories/${id}`, { method: 'DELETE' });
      setCategories((prev) => prev.filter((cat) => cat._id !== id));
    } catch (err) {
      console.error('Error deleting category:', err);
    }
  };

 const handleChange = (e) => {
  const { name, value } = e.target;
  // Convert 'offer' value to a number
  setFormData((prev) => ({ ...prev, [name]: name === 'offer' ? Number(value) : value }));
};

const handleVariantChange = (index, e) => {
  const { name, value } = e.target;
  const newVariants = [...formData.variants];

  if (name.startsWith('size.')) {
    const field = name.split('.')[1]; // "code" | "width" | "height"
    newVariants[index] = {
      ...newVariants[index],
      size: { ...newVariants[index].size, [field]: field === 'code' ? value : Number(value) }
    };
  } else {
    // price & stock
    newVariants[index] = { ...newVariants[index], [name]: Number(value) };
  }

  setFormData((prev) => ({ ...prev, variants: newVariants }));
};


  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { size: { code: '', width: '', height: '' }, price: '', stock: '' }]
    }));
  };

  const removeVariant = (index) => {
    const newVariants = [...formData.variants];
    newVariants.splice(index, 1);
    setFormData((prev) => ({ ...prev, variants: newVariants }));
  };

  const handleImageChange = (e) => {
    setFormData(prev => ({ ...prev, images: Array.from(e.target.files) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // This will now call the main data submission handler
    onSubmit();
  };
  
  const handleImageUpload = (e) => {
    e.preventDefault();
    if (formData.images.length > 0) {
      onImageSubmit(formData.images);
    } else {
      alert('Please select images to upload.');
    }
  };

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal-box">
        <h2>{isUpdate ? 'Update Product' : 'Add New Product'}</h2>
        <form onSubmit={handleSubmit} className="admin-modal-form">
          <input type="text" name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
          <input type="text" name="description" placeholder="Description" value={formData.description} onChange={handleChange} required />
  {/* 🔽 Category Dropdown */}
          <label>Category</label>
          <select name="category" value={formData.category} onChange={handleChange} className='admin-category-dropdown' required>
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id} className='admin-category-options'>
                {cat.name}
              </option>
            ))}
          </select>

          {/* 🔽 Add/Delete Category Section */}
          <div className="admin-category-actions">
            <input
              type="text"
              placeholder="New Category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button type="button" onClick={handleAddCategory}>Add</button>
          </div>

          <ul className="admin-category-list">
            {categories.map((cat) => (
              <li key={cat._id}>
                {cat.name}
                <button
                  type="button"
                  className="delete-cat-btn"
                  onClick={() => handleDeleteCategory(cat._id)}
                >
                  X
                </button>
              </li>
            ))}
          </ul>      

           <input type="number" name="offer" placeholder="Offer (%)" value={formData.offer} onChange={handleChange} min="0"/>

          {/* Variants Section */}
          <h4 style={{marginTop: '20px'}}>Product Variants</h4>
          {formData.variants?.map((variant, index) => (
            <div key={index} className="variant-group">
              <input type="text" name="size.code" placeholder="Size Code (e.g., S, M)" value={variant.size.code} onChange={(e) => handleVariantChange(index, e)} required />
              <input type="number" name="size.width" placeholder="Width" value={variant.size.width} onChange={(e) => handleVariantChange(index, e)} min="0" required />
              <input type="number" name="size.height" placeholder="Height" value={variant.size.height} onChange={(e) => handleVariantChange(index, e)} min="0" required />
              <input type="number" name="price" placeholder="Price" value={variant.price} onChange={(e) => handleVariantChange(index, e)} min="0"  required />
              <input type="number" name="stock" placeholder="Stock" value={variant.stock} onChange={(e) => handleVariantChange(index, e)} min="0" required />
              <button type="button" onClick={() => removeVariant(index)} className="remove-variant-btn">Remove</button>
            </div>
          ))}
          <button type="button" onClick={addVariant} className="add-variant-btn">Add Variant</button>
          
          <div className="admin-modal-actions">
            <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
            <button type="submit">{isUpdate ? 'Update Data' : 'Add Product'}</button>
          </div>
        </form>
        
        {/* New separate form for image upload */}
        
          <form className="admin-modal-form" onSubmit={handleImageUpload}>
            <h4>Update Images</h4>
            <input type="file" name="images" accept="image/*" multiple onChange={handleImageChange} />
            <div className="admin-modal-actions">
              <button type="submit">Upload Images</button>
            </div>
          </form>
        
      </div>
    </div>
  );
};

export default AdminModalForm;