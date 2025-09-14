import '../Styles/Productdetail.css';
import '../Styles/reviews.css'
import axios from 'axios';
import { useParams,useNavigate } from 'react-router-dom';
import { useState,useEffect } from 'react';
import { cartContext } from '../App';
import { useContext } from 'react';
import Suggestion from '../Components/Suggestion';
import Footer from '../Components/Footer';
import StaticHeader from '../Components/StaticHeader';
import Header from '../Components/Header';
import Related from '../Components/Related';
import ReviewForm from '../Components/ReviewForm';
import { AuthContext } from "../AuthContext"; 



const ProductDetail = () => {
    const baseUrl = import.meta.env.VITE_API_URL;
    const {cartItem,setCartItem}=useContext(cartContext);
     const { userAuth } = useContext(AuthContext);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [showSizeError, setShowSizeError] = useState(false);
    const [mainImageIndex, setMainImageIndex] = useState(0);
    const [showCartPopup, setShowCartPopup] = useState(false);
    const [alreadyInCartPopup, setAlreadyInCartPopup] = useState(false);
    const [reviews,setReviews]=useState([]);
    const [showReviewForm,setShowReviewForm]=useState(0);


const handleThumbnailClick = (index) => {
  setMainImageIndex(index);
};

const handleAddToCart = (e, selectedVariant) => {
    e.stopPropagation();
    e.preventDefault();

    if (!selectedVariant) {
        setShowSizeError(true);
        return;
    }

    // Check for existing item using variantId
const exists = cartItem.find(
  item => item.id === product._id && item.variantId === selectedVariant._id
);
    if (exists) {
        setAlreadyInCartPopup(true);
    } else {
        setCartItem([
            ...cartItem,
            {
                id: product._id,
                variantId: selectedVariant._id,
                title: product.title,
                size: selectedVariant.size.code,
                price: Number(selectedVariant.price),
                images: product.images,
                offer: Number(product.offer) || 0,
                qty: 1
            }
        ]);
        setShowCartPopup(true);
    }
};


  const navigate = useNavigate();
    const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${baseUrl}/product/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        } else {
          console.warn('No product found');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      }
    };

    fetchProduct();
  }, [id]);
  
useEffect(() => {
  if (product?.variants?.length > 0) {
    const available = product.variants.find(v => v.stock > 0);
    setSelectedVariant(available || product.variants[0]); 
  }
}, [product]);

useEffect(() => {
  if (product?._id) {
    axios.get(`${baseUrl}/reviews/${product._id}`)
      .then(res => setReviews(res.data))
      .catch(err => console.error("Error fetching reviews:", err));
  }
}, [product?._id]);



//  useEffect(() => {
//   window.scrollTo(0, 0);
// }, [id]);



   return (
  <>
    {alreadyInCartPopup && (
          <div className="cart-popup-overlay">

      <div className="already-in-cart-popup">
        <img src={`${baseUrl}${product.images[0]}`} alt="" className='product-img-popup'/>
<p>
  <span className="highlighted-product">{product.title}</span> already in cart! You can increase quantity there.
</p>        <div className="popup-buttons">
        <button className="close-popup-btn" onClick={() => setAlreadyInCartPopup
(false)}>
          Close
        </button>
        <button className="popup-cart-btn" onClick={() => {
          navigate('/cart');
          setAlreadyInCartPopup(false);
        }}>
          Go to Cart
        </button>
        </div>
      </div>
      </div>
    )}
      {showCartPopup && (
    <div className="cart-popup-overlay">
        <div className="cart-popup">
            <p>Item added to cart! Do you want to go to the cart?</p>
            <div className="popup-buttons">
                <button onClick={() => setShowCartPopup(false)} className="popup-stay-btn">
                    Stay Here
                </button>
                <button onClick={() => {
                    navigate('/cart');
                    setShowCartPopup(false);
                }} className="popup-cart-btn">
                    Go to Cart
                </button>
            </div>
        </div>
    </div>
)}
    {/* <StaticHeader /> */}
    <Header/>
    {product ? (
      <div className="product-detail-wrapper">
        {/* Main image */}
        <div className="main-image-wrapper">
          <img
            src={`${baseUrl}${product.images[mainImageIndex]}`}
            alt={`${product.title} main image`}
            className="main-product-image"
          />
        </div>

        {/* Thumbnails */}
        <div className="thumbnail-wrapper">
          {product.images.map((src, i) => (
            <div
              key={i}
              className={`thumbnail-item ${i === mainImageIndex ? 'active' : ''}`}
              onClick={() => handleThumbnailClick(i)}
            >
              <img
                src={`${baseUrl}${src}`}
                alt={`${product.title} thumbnail ${i + 1}`}
                className="thumbnail-image"
              />
            </div>
          ))}
        </div>

        {/* Product Info */}
        <div className="product-info">
          <h2 className='product-detail-title'>{product.title}</h2>
{selectedVariant && (
    <p className="product-detail-price">
      {product?.offer > 0 ? (
        <>
          <span style={{ textDecoration: 'line-through', color: '#888', marginRight: '8px' }}>
            Rs. {selectedVariant.price}.00
          </span>
          <span style={{ color: '#800020' }}>
            Rs. {(selectedVariant.price - (selectedVariant.price * product?.offer||0) / 100).toFixed(0)}.00
          </span>
        </>
      ) : (
        <>Rs. {selectedVariant?.price}.00</>
      )}
    </p>
  )}
         

 {/* Inches Info */}
          <div className="product-inches">
            <div className="product-inches-header">Size(inchs):</div>
            <div className="product-inches-text">
  {product.variants && product.variants.length > 0 && (
    <div className="product-inches-list">
      {product.variants.map((variant, index) => (
        <div key={index} className="size-item">
          <span className='product-inches-bold'>{variant.size.code}</span>
          - <span>{variant.size.width}</span> × <span>{variant.size.height}</span> inch
           {variant.stock && 
          variant.stock>0 ? (<span className="stock-info"> ({variant.stock} left)</span>):(<span> (out of stocks)</span>)}
        </div>
      ))}
    </div>
  )}
</div>
          </div>
          

          {/* Size Selector */}

{product.variants?.length > 0 && (
    <div className="size-selector">
        <label>Select Size:</label>
        <div className="size-options">
            {product.variants.map((variant, index) => (
                <button
                    key={index}
                    type="button"
                    className={`size-btn ${selectedVariant?._id === variant._id ? 'selected' : ''} ${variant.stock <= 0 ? 'out-of-stock' : ''}`}                    onClick={() => {
                        setSelectedVariant(variant);
                        setShowSizeError(false);
                    }}
                >
                    {variant.size.code}
                </button>
            ))}
        </div>
        {showSizeError && (
            <p className="size-error">Please select a size.</p>
        )}
    </div>
)}


          {/* Add to Cart */}
       <button
  onClick={e => {
    e.preventDefault();
    if (!selectedVariant) {
      setShowSizeError(true);
      return;
    }
    handleAddToCart(e, selectedVariant);
  }}
  className="add-to-cart-btn"
>
  Add to Cart
</button>
  <div className="product-description">
            <div className="product-description-header">Description:</div>
            <p className="product-description-text">{product.description}</p>
          </div>
        </div>

        {/* {reviews} */}
<div className="reviews-section">
  <h3>Customer Reviews</h3>

{reviews.length > 0 ? (
  reviews.map(r => (
    <div key={r._id} className="review-box">
      <div className="review-header">
        <div className="review-user">
          <span className="review-avatar">
            {/* SVG avatar */}
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
              <circle cx="12" cy="7.5" r="4" stroke="#800020" strokeWidth="1.8"/>
              <path d="M4 20c0-4.2 3.6-6.5 8-6.5s8 2.3 8 6.5" stroke="#800020" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </span>
          <strong className="review-name">{r.userName || "Customer"}</strong>
        </div>
        <span className="review-stars">⭐ {r.rating}</span>
      </div>

      <p className="review-text">{r.review}</p>
    </div>
  ))
) : (
  <p>No reviews yet. Be the first to write one!</p>
)}


  <div className="write-review">
    {userAuth ? (
      <>
        {!showReviewForm ? (
          <button
            className="review-btn"
            onClick={() => setShowReviewForm(true)}
          >
            Write a Review
          </button>
        ) : (
          <ReviewForm
            productId={product._id}
            userId={userAuth.id}
            onReviewAdded={() => {
              axios
                .get(`${baseUrl}/reviews/${product._id}`)
                .then(res => setReviews(res.data));
              setShowReviewForm(false);
            }}
          />
        )}
      </>
    ) : (
      <button
        className="review-btn"
        onClick={() => navigate(`/auth?next=/product/${id}`)}
      >
        Login to Write a Review
      </button>
    )}
  </div>
</div>


          
            <Related
      category={product.category}
      currentProductId={product._id}
      limit={5}
    />
            <Suggestion />
      </div>
    ) : (
      <div className="loading-message">Loading product details...</div>
    )}

    <Footer />
  </>
);
}

export default ProductDetail;