// Related.jsx
import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import '../Styles/related.css'; 

const Related = ({ category, currentProductId, limit = 5 }) => {
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const baseUrl = import.meta.env.VITE_API_URL;
  useEffect(() => {
    if (!category) return;

    const controller = new AbortController();
    const fetchRelated = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `${baseUrl}/related?category=${encodeURIComponent(category)}&limit=${limit}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('Failed to fetch related products');

        const { products } = await res.json();

        const filtered = products.filter(p => p._id !== currentProductId);

        setRelatedProducts(filtered);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRelated();
    return () => controller.abort();
  }, [category, currentProductId, limit]);

  if (!category) return null;
  if (loading) return <p>Loading related products...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!relatedProducts.length) return;

  return (
    <div className="related-products">
      <h3>Related Products</h3>
      <div className="related-product-list">
        {relatedProducts.map(product => (
          <NavLink key={product._id} to={`/product/${product._id}`} className="related-product-card">
            {/* Customize display as needed */}
 <img
              src={
                product.images?.length
                  ? `${baseUrl}${product.images[0]}`
                  : '/placeholder.png'
              }
              alt={product.title}
              className="related-image"
            />            <h4>{product.title}</h4>
            <p>₹{product.variants?.length>0 ? product.variants[0].price:'n/a'}</p>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Related;
