import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../Styles/oc.css";

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return navigate("/");

    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (!res.ok) throw new Error("Order not found");
        const data = await res.json();
        setOrder(data);
      } catch (err) {
        console.error("Error fetching order:", err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, navigate]);

  const handleGoHome = () => navigate("/");

  if (loading) return <div>Loading...</div>;
  if (!order) return <div>Order not found.</div>;

  return (
    <div className="order-container">
      <h2>Order Confirmation</h2>
      <p><strong>Order ID:</strong> {order._id}</p>
      <p><strong>Status:</strong> {order.status}</p>

      <h3>Customer Details</h3>
      <div className="customer-info">
        <p><strong>Name:</strong> {order.customer?.name}</p>
        <p><strong>Email:</strong> {order.customer?.email}</p>
        <p><strong>Phone:</strong> {order.customer?.phone}</p>
        <p><strong>Address:</strong> {order.customer?.address}, {order.customer?.city} - {order.customer?.zip}</p>
      </div>

      <h3>Items</h3>
      <div className="order-items">
        {order.items.map((item, i) => (
          <div key={i} className="order-item">
            <p><strong>{item.title}</strong></p>
            <p>Size: {item.size}</p>
            <p>Qty: {item.qty}</p>
            <p>Price: ₹{item.price}</p>
            <p><strong>Subtotal: ₹{item.price * item.qty}</strong></p>
          </div>
        ))}
      </div>

      <h3>Total Amount</h3>
      <p className="total-amount">₹{order.totalAmount}</p>

      {order.shipping?.trackingId && (
        <div className="shipping-info">
          <h3>Shipping</h3>
          <p><strong>Tracking ID:</strong> {order.shipping.trackingId}</p>
        </div>
      )}

      <button className="home-button" onClick={handleGoHome}>
        Go to Home
      </button>
    </div>
  );
};

export default OrderConfirmation;
