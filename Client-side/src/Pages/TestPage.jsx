import React from 'react';
import '../Styles//testtheme.css';

const HomePage = () => {
  return (
    <div className="homepage">
      <header className="hero-banner">
        <h1 className="site-title">Royal Booster Awards</h1>
        <p className="tagline">Celebrate Excellence. Honor Achievement.</p>
        <button className="cta-button">Shop Now</button>
      </header>

      <section className="featured-products">
        <h2 className="section-title">Featured Trophies</h2>
        <div className="product-grid">
          {/* Example Product Card */}
          <div className="product-card">
            <img src="/images/trophy1.jpg" alt="Royal Booster Trophy" />
            <h3 className="product-name">Royal Booster</h3>
            <p className="product-description">
              A premium trophy crafted to honor greatness with elegance.
            </p>
            <button className="buy-button">Buy Now</button>
          </div>
          {/* Add more product cards here */}
        </div>
      </section>

      <footer className="site-footer">
        <p>&copy; 2025 Royal Booster Awards. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default HomePage;