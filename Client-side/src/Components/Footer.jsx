import '../Styles/footer.css';
import { Link } from 'react-router-dom';
const Footer = () => (
  <footer className="footer-container">
    <div className="footer-content">
      <div className="footer-brand">
        <img src="/Virudhugal_banner.jpg" alt="" className='static-virudhugal-logo'/>
      </div>
      <div className="footer-nav">
        <div className="footer-section">
          <h4>Quick Links</h4>
          <a href="/">Home</a>
          <a href="/about">About Us</a>
          <a href="/privacy">Privacy Policy</a>
<Link to="/terms">Terms of Service</Link>        </div>
        <div className="footer-section">
          <h4>Contact & Support</h4>
          <p>Email: <a href="mailto:contact@virudugal.com">contact@virudugal.com</a></p>
          <p>Phone: <a href="tel:+919800000000">+91‑9800000000</a></p>
        </div>
        <div className="footer-section">
          <h4>Stay Connected</h4>
          <div className="social-icons">
            {/* Replace with real links or icons */}
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="Instagram">📸</a>
            <a href="#" aria-label="Facebook">📘</a>
          </div>
        </div>
        <div className="footer-section newsletter">
          <h4>Subscribe</h4>
          <form onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Your email" required />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© <span className="footer_year">{new Date().getFullYear()}</span> Virudugal. All rights reserved.</p>
        <p>Designed with ❤️ in India.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
