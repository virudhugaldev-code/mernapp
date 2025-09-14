import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import '../Styles/suggestion.css'; // Create this file for custom styles

const Suggestion = () => {
  const baseUrl = import.meta.env.VITE_API_URL;
  const [suggestedProducts, setSuggestedProducts] = useState([]);

  useEffect(() => {
    const fetchSuggested = async () => {
      const res = await fetch(`${baseUrl}/suggest?limit=5`);
      const data = await res.json();
      setSuggestedProducts(data.products || []);
    };
    fetchSuggested();
  }, []);


  return (
    <div className="suggested-wrapper">
      <h2 className="suggested-heading">You May Also Like</h2>
      <div className="suggested-scroll-container">
        {suggestedProducts.map((product) => (
          <NavLink key={product._id} to={`/product/${product._id}`} className="suggested-mini-card">
            <img
              src={
                product.images?.length
                  ? `${baseUrl}${product.images[0]}`
                  : '/placeholder.png'
              }
              alt={product.title}
              className="suggested-image"
            />
            <div className="suggested-info">
              <p className="suggested-title">{product.title}</p>
              <p className="suggested-price">₹{product.variants?.length>0 ? product.variants[0].price: 'n/a'}</p>
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Suggestion;
