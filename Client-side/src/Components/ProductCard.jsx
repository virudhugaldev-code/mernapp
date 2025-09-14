import { NavLink, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useContext, useRef } from 'react';
import '../Styles/productcard.css';
import '../Styles/menubar.css';
import { cartContext } from '../App';
import OurClients from './OurClients'

const ProductCard = () => {
  const [products, setProducts] = useState([]);
  const [showCartPopup, setShowCartPopup] = useState(false);
  const [alreadyInCartPopup, setAlreadyInCartPopup] = useState(false);
  const [sort, setSort] = useState("nameAsc"); 
  const [showSizeError, setShowSizeError] = useState(false);

const [categories, setCategories] = useState([]);
  const [params] = useSearchParams();
  const { cartItem, setCartItem } = useContext(cartContext);

  const baseUrl = import.meta.env.VITE_API_URL;
  // Create refs for each category section
   const sectionRefs = useRef({});

 useEffect(() => {
    const fetchData = async () => {
      const query = params.toString();
      const res = await fetch(`${baseUrl}/product?${query}&sort=${sort}`);
      const data = await res.json();
      setProducts(data.products);
    };

    const fetchCategories = async () => {
      const res = await fetch(`${baseUrl}/categories`);
      const data = await res.json();
      setCategories(data || []);
    };

    fetchData();
    fetchCategories();
  }, [params, baseUrl, sort]);


// Filter categories that actually have products
const categoriesWithProducts = categories.filter((cat) =>
  products.some((p) => String(p.category).toLowerCase() === String(cat.name).toLowerCase())
);


 const handleScrollToCategory = (catId) => {
  sectionRefs.current[catId]?.scrollIntoView({ behavior: "smooth", block: "start" });
};

  // ✅ Add to cart function
  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    e.preventDefault();

    // Pick smallest available variant → check S first, then M, else first available
    let selectedVariant =
      product.variants?.find((v) => v.size?.code?.toLowerCase() === 's') ||
      product.variants?.find((v) => v.size?.code?.toLowerCase() === 'm') ||
      product.variants?.[0];

    if (!selectedVariant) {
      setShowSizeError(true);
      return;
    }

    // Check for existing item using variantId
    const exists = cartItem.find(
      (item) => item.id === product._id && item.variantId === selectedVariant._id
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
          size: selectedVariant.size?.code,
          price: Number(selectedVariant.price),
          images: product.images,
          offer: Number(product.offer) || 0,
          qty: 1,
        },
      ]);
      setShowCartPopup(true);
    }
  };

  return (
    <div className="product-container-wrapper">
      {/* Sort bar */}
      <div className="sort-bar">
        <label htmlFor="sortSelect">Sort by:</label>
        <select
          id="sortSelect"
          className="sort-dropdown"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="nameAsc">Name (A - Z)</option>
          <option value="nameDesc">Name (Z - A)</option>
          <option value="priceAsc">Price (Low to High)</option>
          <option value="priceDesc">Price (High to Low)</option>
          <option value="moqAsc">MOQ (Low to High)</option>
          <option value="moqDesc">MOQ (High to Low)</option>
        </select>
      </div>
      {categoriesWithProducts.length > 0 && (
        <div className="product-menu-bar-container">
          <div className="product-menu-bar-header">choose yours:</div>
         {categoriesWithProducts.map((cat) => (
  <button
    className="menu-bar-options"
    key={cat._id}
    onClick={() => handleScrollToCategory(cat._id)}
  >
    {cat.name}
  </button>
))}

        </div>
      )}

      <div className="product-container">
       {categoriesWithProducts.map((cat) => {
  const categoryProducts = products.filter(
    (p) => String(p.category).toLowerCase() === String(cat.name).toLowerCase()
  );
  if (!categoryProducts.length) return null;

          return (
               <div
                 key={cat._id}
                 ref={(el) => (sectionRefs.current[cat._id] = el)}
                 className="category-section"
               >              
               <h2 className="category-header">{cat.name}</h2>
              <div className="product-container-cards-box">
                {categoryProducts.map((product) => {
                  // Find the "smallest" variant for display
                  let smallVariant =
                    product.variants?.find((v) => v.size?.code?.toLowerCase() === 's') ||
                    product.variants?.find((v) => v.size?.code?.toLowerCase() === 'm') ||
                    product.variants?.[0];

                  if (!smallVariant) return null;

                  const smallPrice = smallVariant?.price;
                  const offerPercent = Number(product.offer) || 0;
                  const offeredPrice =
                    smallPrice ? smallPrice - (smallPrice * offerPercent) / 100 : null;

                  return (
                    <div key={product._id} className="product-cards">
                      <NavLink to={`/product/${product._id}`} className="product-link">
                        <div className="product-image">
                          <img
                            src={
                              product.images?.length
                                ? `${baseUrl}${product.images[0]}`
                                : '/placeholder.png'
                            }
                            alt={product.title}
                          />
                          {product.offer > 0 && (
                            <div className="offer-badge">{product.offer}% Off</div>
                          )}
                        </div>
                        <div className="product-details">
                          <h3 className="product-title">{product.title}</h3>

                          <div className="card-size-btn-wrapper">
                            {product.variants?.map((variant) => (
                              <button key={variant.size?.code} className="card-size-btn">
                                {variant.size?.code}
                              </button>
                            ))}
                          </div>

                          <span className="product-price">
                            {product.offer && smallPrice ? (
                              <>
                                <span
                                  style={{
                                    textDecoration: 'line-through',
                                    color: '#888',
                                    marginRight: '8px',
                                  }}
                                >
                                  ₹{smallPrice.toFixed(0)}
                                </span>
                                <span style={{ color: '#800020' }}>
                                  ₹{offeredPrice.toFixed(0)}
                                </span>
                              </>
                            ) : (
                              <span style={{ color: '#800020' }}>₹{smallPrice.toFixed(0)}</span>
                            )}
                          </span>

                          {/* ✅ Add to Cart Button */}
                          <button
                            className="add-to-cart"
                            onClick={(e) => handleAddToCart(e, product)}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </NavLink>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <OurClients />
    </div>
  );
};

export default ProductCard;
