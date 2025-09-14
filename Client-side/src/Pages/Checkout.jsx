import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { cartContext } from '../App';
import { AuthContext } from '../AuthContext';
import RazorPayButton from '../Components/RazorPayButton';
import '../Styles/checkout.css';

const Checkout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { cartItem, setCartItem } = useContext(cartContext);
    const accessToken = sessionStorage.getItem('accessToken');
    const { isAuthed } = useContext(AuthContext);
    const baseUrl = import.meta.env.VITE_API_URL;

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: 'Tamil Nadu',
        zip: ''
    });
    const [userId, setUserId] = useState(null);
    const [razorpayOrderId, setRazorpayOrderId] = useState('');
    const [showPaymentConfirmation, setShowPaymentConfirmation] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderCompleted, setOrderCompleted] = useState(false);
const totalAmount = cartItem.reduce((acc, item) => {
    // Check if an offer exists and is greater than 0
    if (item.offer > 0) {
        // Calculate the discounted price for a single item
        const discountedPrice = item.price - (item.price * item.offer / 100);
        // Add the total discounted price for this item to the accumulator
        return acc + (discountedPrice * item.qty);
    } else {
        // If no offer, add the regular price times quantity
        return acc + (item.price * item.qty);
    }
}, 0);
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

   
const handleOrderSubmit = async (e) => {
  e.preventDefault();
  setIsProcessing(true);


  try {
    // 2. Update user profile with checkout details
    await fetch(`${baseUrl}/user/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        zip: formData.zip,
        state: formData.state,
      }),
    });

    // 3. Proceed to create the order
    const orderData = {
      user: userId,
      customer: formData,
      items: cartItem,
      amount: totalAmount * 100,
    };

    const response = await fetch(`${baseUrl}/order/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" ,Authorization: `Bearer ${accessToken}`},
      body: JSON.stringify(orderData),
    });

    const data = await response.json();
    setRazorpayOrderId(data.razorpayOrderId);
    setShowPaymentConfirmation(true);
  } catch (error) {
    console.error("Checkout failed:", error);
  } finally {
    setIsProcessing(false);
  }
};


    useEffect(() => {
        const fetchUserData = async () => {
            if (!accessToken) return;
            try {
                const response = await fetch(`${baseUrl}/user/profile`, {
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });
                const data = await response.json();
                setUserId(data._id);
                setFormData(prevData => ({
                    ...prevData,
                    name: data.name || '',
                    email: data.email || '',
                    phone:data.phone||'',
                    address: data.address || '',
                    city:data.city||'',
                    zip:data.zip||''

                }));
            } catch (error) {
                console.error("Failed to fetch user data:", error);
            }
        };
        fetchUserData();
    }, [accessToken]);

 if (!location.state?.fromCart || (cartItem.length === 0 && !orderCompleted)) {
    return <Navigate to="/cart" replace />;
}


    if (!isAuthed) {
        return <Navigate to="/" replace />;
    }


//     if (orderCompleted) {
//   return (
//     <div className="checkout-container">
//       <h2 className="checkout-header">Thank you!</h2>
//       <p>Your order has been placed successfully. Redirecting to profile...</p>
//     </div>
//   );
// }

    return (
        <div className="checkout-container">
            <h2 className="checkout-header">Checkout</h2>
            <div className="checkout-main-layout">
                <div className="checkout-summary">
                    <h3>Your Items</h3>
                    {cartItem.map((item, index) => (
                       <div key={item.variantId} className="checkout-item"> 
                       <img src={item.images?.length > 0 ? `${baseUrl}${item.images[0]}` : 'https://placehold.co/100x100/e0e0e0/000000?text=Product'} alt="product-image" className='checkout-image' />
                       <p>{item.title}</p>
                       <p>Size: {item.size}</p>
                       <p>Qty: {item.qty}</p>
                   <p>₹ {item.offer ? (item.price - (item.price * item.offer / 100)).toFixed(0) : item.price}</p>
                     </div>
                    ))}
                    <h3 className="checkout-total">Total: ₹{totalAmount.toFixed(2)}</h3>
                </div>

                {!showPaymentConfirmation ? (
                    <div className="checkout-content">
                        <form className="checkout-form" onSubmit={handleOrderSubmit} autoComplete='off'>
                            <div className="form-group">
                                <h4>Contact Information</h4>
                                <input type="email" name="email" placeholder="Email" required onChange={handleChange} value={formData.email} />
                                <input type="tel" name="phone" placeholder="Phone Number" required onChange={handleChange} value={formData.phone} inputMode="numeric" />
                            </div>

                            <div className="form-group">
                                <h4>Shipping Address</h4>
                                <input type="text" name="name" placeholder="Full Name" required onChange={handleChange} autoComplete='off' value={formData.name} />
                                <textarea name="address" placeholder="Full Address" required onChange={handleChange} value={formData.address}></textarea>
                                <div className="address-container-checkout">
                                    <span className='shipping-note'>*Currently We are available only at Tamil Nadu*</span>
                                    <div className="city-zip-group">
                                        <input type="text" name="city" placeholder="City" required onChange={handleChange} value={formData.city} />
                                        <input type="text" name="state" value={formData.state} readOnly />
                                        <input type="text" name="zip" placeholder="PIN Code" required onChange={handleChange} value={formData.zip} />
                                    </div>
                                </div>
                            </div>
                            <button type="submit" className="checkout-confirm-btn" disabled={isProcessing}>
                                {isProcessing ? 'Processing...' : 'Proceed to Payment'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="payment-confirmation-container">
                        <h3>Payment Information</h3>
                        <div className="payment-images">
                            <img src='https://placehold.co/100x50/e0e0e0/000000?text=Mastercard' alt="Mastercard" />
                            <img src='https://placehold.co/100x50/e0e0e0/000000?text=Visa' alt="Visa" />
                            <img src='https://placehold.co/100x50/e0e0e0/000000?text=RuPay' alt="RuPay" />
                        </div>
                        <p className="redirect-message">
                            Click the button below to complete your payment. You will be redirected to Razorpay's secure payment gateway.
                        </p>
                        {razorpayOrderId && (
                            <RazorPayButton
                                orderId={razorpayOrderId}
                                amount={totalAmount * 100}
                                user={formData}
                                setCartItem={setCartItem}
                                setOrderCompleted={setOrderCompleted}
                                finalAmount={totalAmount.toFixed(2)}
                            />
                        )}
                        <p className="total-amount-display">Total Amount: ₹{totalAmount.toFixed(2)}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Checkout;
