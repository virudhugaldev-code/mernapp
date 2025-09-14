import '../Styles/cart.css';
import { cartContext } from '../App';
import { AuthContext } from '../AuthContext';
import { useContext, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import StaticHeader from '../Components/StaticHeader';
import Header from '../Components/Header'

const Cart = () => {
    const navigate = useNavigate();
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    // REMOVED: const [itemsUnavailable, setItemsUnavailable] = useState(false);
    const { cartItem, setCartItem } = useContext(cartContext);
    const { isAuthed } = useContext(AuthContext);
    const [toDelete, setToDelete] = useState(null);
    const baseUrl = import.meta.env.VITE_API_URL;

    const confirmDelete = () => {
        const updated = cartItem.filter(item =>
            !(item.id === toDelete.id && item.variantId === toDelete.variantId)
        );
        setCartItem(updated);
        localStorage.setItem('cart', JSON.stringify(updated));
        setToDelete(null);
    };

    const handleCheckout = async () => {
  if (!isAuthed) {
    setShowLoginPrompt(true);
    return;
  }

  try {
    const response = await fetch(`${baseUrl}/order/verify-stock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cartItem }),
    });

    const data = await response.json();

    if (!data.isAvailable) {
      alert(data.message); // show error
      return; // stop navigation
    }

    // ✅ Authenticated + stock is fine → go to checkout
    navigate("/checkout", { state: { fromCart: true } });
  } catch (error) {
    console.error("Error verifying stock:", error);
    alert("Something went wrong while checking stock.");
  }
};


    const increaseQty = (variantId) => {
        const updated = cartItem.map(item => {
            if (item.variantId === variantId) {
                if (item.qty < item.stock) {
                    return { ...item, qty: item.qty + 1 };
                } else {
                    alert(`Maximum stock for this item is ${item.stock}.`); 
                    return item;
                }
            }
            return item;
        });
        setCartItem(updated);
        localStorage.setItem('cart', JSON.stringify(updated));
    };

    const decreaseQty = (variantId) => {
        const updated = cartItem.map(item =>
            item.variantId === variantId && item.qty > 1
                ? { ...item, qty: item.qty - 1 }
                : item
        );
        setCartItem(updated);
        localStorage.setItem('cart', JSON.stringify(updated));
    };

    // The corrected useEffect hook that syncs the cart with the backend.
useEffect(() => {
    const syncCartWithBackend = async () => {
        const updatedCart = await Promise.all(
            cartItem.map(async (item) => {
                try {
                    // Make sure you're using the correct item.id
                    const res = await fetch(`${baseUrl}/product/${item.id}`);
                    if (!res.ok) {
                        return { ...item, isRemoved: true };
                    }
                    const latestProduct = await res.json();
                    const variant = latestProduct.variants.find(v => String(v._id) === String(item.variantId));

                   if (variant) {
  return {
    ...item,
    stock: variant.stock,
    price: Number(variant.price),
    offer: Number(latestProduct.offer),
  };
} else {
  return { ...item, isRemoved: true };
}

                } catch (error) {
                    console.error("Failed to sync cart item:", error);
                    return { ...item, isRemoved: true };
                }
            })
        );
        const finalCart = updatedCart.filter(item => !item.isRemoved && item.qty > 0);
        setCartItem(finalCart);
        localStorage.setItem('cart', JSON.stringify(finalCart));
    };

    if (cartItem.length > 0) {
        syncCartWithBackend();
    }
}, [cartItem.length, baseUrl, setCartItem]);
    // Calculation to fix the total amount
    const totalAmount = cartItem.reduce((acc, item) => {
        // Ensure item.offer and item.price are numbers and fallback to 0 if missing
        const price = Number(item.price) || 0;
        const offer = Number(item.offer) || 0;
        const qty = Number(item.qty) || 0;
        const discountedPrice = offer > 0
            ? price * (1 - offer / 100)
            : price;
        return acc + discountedPrice * qty;
    }, 0);

    return (
        <div className="cart-wrapper">
            {/* <StaticHeader /> */}
            <Header/>
            <div className="cart-container">
                {cartItem.length > 0 ? (
                    <div className="cart-items">
                        {/* REMOVED: The itemsUnavailable check */}
                        {cartItem.map((item) => (
                            <div key={item.variantId} className="cart-item"> 
                                <div className="cart-item-details-group">
                                    <img
                                        src={item.images ? `${baseUrl}${item.images[0]}` : 'https://placehold.co/100x100/e0e0e0/000000?text=Product'}
                                        alt={item.title}
                                        className="cart-item-image"
                                    />
                                    <div className="cart-item-info">
                                        <p className="cart-item-title">{item.title}</p>
                                        {Number(item.offer) > 0 ? (
                                            <div className="cart-item-price-group">
                                                <p className="cart-item-price-original">
                                                    ₹{Number(item.price).toFixed(0)}
                                                </p>
                                                <p className="cart-item-price-discounted">
                                                    ₹{(Number(item.price) * (1 - Number(item.offer) / 100)).toFixed(0)}
                                                </p>
                                                <p className="cart-item-offer">{Number(item.offer)}% OFF</p>
                                            </div>
                                        ) : (
                                            <p className="cart-item-price">₹{Number(item.price).toFixed(2)}</p>
                                        )}
                                        <p className="cart-item-size">Size: {item.size || 'None'}</p>
                                    </div>
                                </div>
                                <div className="cart-item-quantity-controls">
                                    <p className="cart-item-stock">
                          {item.stock > 0 ? `In stock: ${item.stock}` : "Out of stock"} </p>
                                    <button className="cart-decrease-btn" onClick={() => decreaseQty(item.variantId)}>-</button>
                                    <p className="cart-item-quantity">Quantity: {item.qty}</p>
                                    <button className="cart-increase-btn" onClick={() => increaseQty(item.variantId)}>+</button>
                                </div>
                                <button className="delete-btn" onClick={() => setToDelete({ id: item.id, variantId: item.variantId })}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill" viewBox="0 0 16 16">
                                        <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zM5.5 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 5.5 5zM8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5zM10.5 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 10.5 5z" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                        <h3 className="cart-total-amount">
                            Total Amount: ₹{totalAmount.toFixed(0)}
                        </h3>
                        <button className="cart-checkout-btn" onClick={handleCheckout}>
                            Check Out
                        </button>
                    </div>
                ) : (
                    <div className="rb-empty-cart-container">
                        <svg className="rb-empty-cart-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <path d="M16 10a4 4 0 0 1-8 0"></path>
                            <line x1="16" y1="14" x2="8" y2="14"></line>
                            <line x1="16" y1="18" x2="8" y2="18"></line>
                        </svg>
                        <h1 className="rb-cart-title">Your Cart is Empty</h1>
                        <p className="rb-cart-message">There are no items in your cart. Start your journey to acquire the finest treasures.</p>
                        <NavLink to={'/'} className="rb-purchase-button">Continue Shopping</NavLink>
                    </div>
                )}
                {toDelete && (
                    <div className="confirm-overlay">
                        <div className="confirm-box">
                            <p>Are you sure you want to remove this item?</p>
                            <button onClick={confirmDelete}>Yes</button>
                            <button onClick={() => setToDelete(null)}>No</button>
                        </div>
                    </div>
                )}
                {showLoginPrompt && (
                    <div className="confirm-overlay">
                        <div className="confirm-box">
                            <p>You need to be logged in to proceed to checkout. Would you like to log in or sign up now?</p>
                            <button onClick={() => navigate('/auth?next=/checkout')}>Yes, Log In / Sign Up</button>
                            <button onClick={() => setShowLoginPrompt(false)}>No, stay here</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
