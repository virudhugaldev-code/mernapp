import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Custom Alert component
const CustomAlert = ({ message, onClose,setCartItem}) => {
  const navigate = useNavigate();
  if (!message) return null;

  const handleClose = () => {
     onClose();
     setCartItem([]); 
      localStorage.removeItem("cart");
    navigate("/profile"); // redirect after closing
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
        <p className="text-gray-800 text-center">{message}</p>
        <button onClick={handleClose} className="post-payment-ok-button">
          OK
        </button>
      </div>
    </div>
  );
};

const RazorPayButton = ({ orderId, amount, user, setCartItem, setOrderCompleted }) => {
  const [alertMessage, setAlertMessage] = useState(null);
  const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  // sanitize helper
  const sanitize = (str = "") =>
    str
      .toString()
      .replace(
        /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}]/gu,
        ""
      );

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayment = () => {
    if (!scriptLoaded) {
      setAlertMessage("Payment button not ready. Please try again in a moment.");
      return;
    }

    const options = {
      key: 'rzp_test_R5GSDMKZzVJjRo', // ✅ use env var
      amount,
      currency: "INR",
      name: "Your Store",
      description: "Order Payment",
      order_id: orderId,
      handler: async (response) => {
  try {
    const formData = new FormData();
    formData.append("razorpay_payment_id", response.razorpay_payment_id);
    formData.append("razorpay_order_id", response.razorpay_order_id);
    formData.append("razorpay_signature", response.razorpay_signature);

    const backendUrl = "http://localhost:8000/order/payment/callback";
    const res = await fetch(backendUrl, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (res.ok && data.status === "success") {
      setAlertMessage("✅ Payment successful! Your order is confirmed.");
      setIsPaymentSuccessful(true);
      setOrderCompleted(true);
     
    } else {
      setAlertMessage(`❌ Payment failed: ${data.message || "Verification failed"}`);
    }
  } catch (error) {
    console.error("Error during payment verification:", error);
    setAlertMessage("⚠️ Error verifying payment. Please contact support.");
  }
}
,
      prefill: {
        name: sanitize(user?.name),
        email: sanitize(user?.email),
        contact: sanitize(user?.phone),
      },
      modal: {
        ondismiss: async () => {
          // ❌ user closed payment modal without paying
          // await fetch(`http://localhost:8000/order/mark-failed/${orderId}`, {
          //   method: "PUT",
          // });
          setAlertMessage("Payment was cancelled.");
        },
      },
      notes: { address: "Business address" },
      theme: { color: "#3399cc" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <>
      {!isPaymentSuccessful ? (
        <button
          onClick={handlePayment}
          className="razorpay-button"
          disabled={!scriptLoaded}
        >
          {scriptLoaded ? "Pay Now" : "Loading..."}
        </button>
      ) : (
        <p className="post-payment-confirmation-message">
          Your order is confirmed. Check your order in your profile!
        </p>
      )}
      <CustomAlert
        message={alertMessage}
        onClose={() => setAlertMessage(null)}
        setCartItem={setCartItem}
      />
    </>
  );
};

export default RazorPayButton;
