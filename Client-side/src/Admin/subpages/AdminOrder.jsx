import React, { useEffect, useState } from 'react';
import '../../Styles/adminorder.css'; // Make sure this CSS file exists
import ShipOrderForm from './ShipOrderForm';

const AdminOrder = () => {
    // State variables to hold the filtered orders
    const [currentOrders, setCurrentOrders] = useState([]);
    const [shippedOrders, setShippedOrders] = useState([]);
    const [deliveredOrders, setDeliveredOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // New state to manage the active view
    const [activeView, setActiveView] = useState('current'); // 'current', 'shipped', or 'delivered'

    const fetchOrders = async () => {
        try {
            const accessToken = sessionStorage.getItem("accessToken");
            const headers = { 'Authorization': `Bearer ${accessToken}` };
            
            // Fetch ALL orders with a single API call
            const res = await fetch('http://localhost:8000/admin/orders', { headers });

            if (!res.ok) {
                console.error('Error fetching orders:', res.status, res.statusText);
                throw new Error('Unauthorized or server error');
            }

            const data = await res.json();
            
            // Filter the data into the three categories on the frontend
            const current = data.filter(order => order.status === 'created' || order.status === 'paid');
            const shipped = data.filter(order => order.status === 'shipped');
            const delivered = data.filter(order => order.status === 'delivered');

            setCurrentOrders(current);
            setShippedOrders(shipped);
            setDeliveredOrders(delivered);

        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const accessToken = sessionStorage.getItem("accessToken");
            const res = await fetch(`http://localhost:8000/admin/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!res.ok) {
                throw new Error('Failed to update order status');
            }

            // Re-fetch all orders to reflect the change
            fetchOrders();

        } catch (error) {
            console.error('Error updating order status:', error);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const renderOrders = (orders, statusType) => {
        if (orders.length === 0) {
            return <p className="admin-no-orders-text">No {statusType} orders found.</p>;
        }
        return orders.map((order, index) => (
            <div key={order._id} className="admin-order-card">
                <h3>Order #{index + 1}</h3>
                <p><strong>Status:</strong> <span className={`admin-order-status-badge admin-status-${statusType}`}>{order.status || 'Unknown'}</span></p>
                <p><strong>Name:</strong> {order.customer?.name || 'N/A'}</p>
                <p><strong>Total:</strong> ₹{order.totalAmount || 0}</p>
                <div className="admin-items">
                    <strong>Items:</strong>
                    <ul>{order.items?.map((item, idx) => (<li key={idx}>{item.title} - ₹{item.price} × {item.qty} - {item.size}</li>))}</ul>
                </div>
                <p className="admin-order-date">Placed on: {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : 'Unknown'}</p>
                <div className="admin-order-actions">
                    {order.status === 'paid' && (
  <button 
    onClick={() => setSelectedOrder(order._id)} 
    className="admin-btn-shipped"
  >
    Mark as Shipped
  </button>
)}
                    {order.status === 'shipped' && (
                        <button onClick={() => updateOrderStatus(order._id, 'delivered')} className="admin-btn-delivered">Mark as Delivered</button>
                    )}
                </div>
            </div>
        ));
    };

    return (
        <div className="admin-order-page">
            <h1 className="admin-page-title">All Orders</h1>

            <div className="admin-order-nav-control">
                <button 
                    onClick={() => setActiveView('current')} 
                    className={`admin-nav-button ${activeView === 'current' ? 'active' : ''}`}>
                    Current Orders
                </button>
                <button 
                    onClick={() => setActiveView('shipped')} 
                    className={`admin-nav-button ${activeView === 'shipped' ? 'active' : ''}`}>
                    Shipped Orders
                </button>
                <button 
                    onClick={() => setActiveView('delivered')} 
                    className={`admin-nav-button ${activeView === 'delivered' ? 'active' : ''}`}>
                    Delivered Orders
                </button>
            </div>

            {loading ? (
                <p className="admin-loading-text">Loading orders...</p>
            ) : (
                <div className="admin-orders-section-container">
                    {activeView === 'current' && (
                        <div className="admin-orders-section">
                            <h2 className="admin-section-title">Current Orders</h2>
                            <div className="admin-orders-container">
                                {renderOrders(currentOrders, 'current')}
                            </div>
                        </div>
                    )}

                    {activeView === 'shipped' && (
                        <div className="admin-orders-section">
                            <h2 className="admin-section-title">Shipped Orders</h2>
                            <div className="admin-orders-container">
                                {renderOrders(shippedOrders, 'shipped')}
                            </div>
                        </div>
                    )}

                    {activeView === 'delivered' && (
                        <div className="admin-orders-section">
                            <h2 className="admin-section-title">Delivered Orders</h2>
                            <div className="admin-orders-container">
                                {renderOrders(deliveredOrders, 'delivered')}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {selectedOrder && (
  <ShipOrderForm
    orderId={selectedOrder}
    onSuccess={() => {
      setSelectedOrder(null);
      fetchOrders(); // refresh list
    }}
    onCancel={() => setSelectedOrder(null)}
  />

)}
        </div>
    );
};

export default AdminOrder;
