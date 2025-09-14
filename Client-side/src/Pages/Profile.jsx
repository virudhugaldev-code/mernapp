// Pages/Profile.jsx

import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import "../Styles/profile.css";
import { AuthContext } from "../AuthContext";
import StaticHeader from "../Components/StaticHeader";

const Profile = () => {
  const baseUrl = import.meta.env.VITE_API_URL;
  const { userAuth, loadingAuth, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [user, setUser] = useState(null); 
  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // ✅ New useEffect to synchronize local state with AuthContext
  useEffect(() => {
    // If userAuth changes and is not null, update the local user state
    if (userAuth) {
      setUser(userAuth);
    }
  }, [userAuth]);

  // Helper function to handle fetch errors, especially unauthorized ones
  const handleFetchError = (res) => {
    if (res.status === 401 || res.status === 403) {
      console.error("Authentication error: Token expired or invalid.");
      logout(); 
      navigate('/login?next=/profile', { replace: true });
      return false;
    }
    return true;
  };

  // Fetch profile + orders when logged in
  useEffect(() => {
    if (loadingAuth || !userAuth) {
        setLoadingOrders(false);
        return;
    }

    const token = sessionStorage.getItem("accessToken"); 

    // Fetch profile
    fetch(`${baseUrl}/user/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!handleFetchError(res)) return; 
        return res.json();
      })
      .then((data) => {
        setUser(data); 
      })
      .catch((err) => {
        console.error("Error fetching profile:", err);
      });

    // Fetch orders
    fetch(`${baseUrl}/user/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!handleFetchError(res)) return; 
        return res.json();
      })
      .then((data) => {
        setOrders(data);
      })
      .catch((err) => {
        console.error("Error fetching orders:", err);
      })
      .finally(() => { 
        setLoadingOrders(false);
      });
  }, [userAuth, loadingAuth, logout, navigate]); 

  const handleEditToggle = () => setIsEditing(!isEditing);

  const handleSave = () => {
    const token = sessionStorage.getItem("accessToken");
    fetch(`${baseUrl}/user/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: user.name,phone:user.phone , address: user.address , city: user.city , zip:user.zip }),
    })
      .then((res) => {
        if (!handleFetchError(res)) return; 
        return res.json();
      })
      .then((updated) => {
        setUser(updated);
        setIsEditing(false);
      })
      .catch((err) => console.error("Error updating profile:", err));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  if (loadingAuth || !user) return <p>Loading profile...</p>;

  return (
    <>
    <StaticHeader/>
    <div className="profile-page">
      <div className="profile-container">
        <section className="profile-details">
          <h2 className="heading-merriweather">User Profile</h2>
          <div className="profile-item">
            <label>Email:</label>
            <p>{user.email}</p>
          </div>
          <div className="profile-item">
            <label>Name:</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={user.name || ""}
                onChange={handleChange}
                className="edit-input"
              />
            ) : (
              <p>{user.name || "Not provided"}</p>
            )}
          </div>
            <div className="profile-item">
            <label>phone no:</label>
            {isEditing ? (
              <input
                name="phone"
                value={user.phone || ""}
                onChange={handleChange}
                className="edit-input"
              />
            ) : (
              <p>{user.phone || "Not provided"}</p>
            )}
          </div>
          <div className="profile-item">
            <label>Address:</label>
            {isEditing ? (
              <textarea
                name="address"
                value={user.address || ""}
                onChange={handleChange}
                className="edit-input"
              />
            ) : (
              <p>{user.address || "Not provided"}</p>
            )}
          </div>
             <div className="profile-item">
            <label>city:</label>
            {isEditing ? (
              <input
                name="city"
                value={user.city || ""}
                onChange={handleChange}
                className="edit-input"
              />
            ) : (
              <p>{user.city || "Not provided"}</p>
            )}
          </div>
            <div className="profile-item">
            <label>PIN Code:</label>
            {isEditing ? (
              <input
                name="zip"
                value={user.zip || ""}
                onChange={handleChange}
                className="edit-input"
              />
            ) : (
              <p>{user.zip || "Not provided"}</p>
            )}
          </div>
          <div className="profile-buttons">
          <button onClick={isEditing ? handleSave : handleEditToggle} className="edit-profile-btn">
            {isEditing ? "Save" : "Edit Profile"}
          </button>
          
          <button onClick={()=>{logout()}} className="logout-btn">Logout</button>
          </div> 
        </section>

        <section className="orders-section">
  <h2>My Orders 🛍️</h2>
  {loadingOrders ? (
    <p>Loading orders...</p>
  ) : orders.length > 0 ? (
    <div className="orders-list">
      {orders.map(order => (
        <div key={order._id} className="order-card">
          <div className="order-header">
            <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString('en-GB')}</p>
            <p><strong>Total:</strong> ₹{order.totalAmount.toFixed(2)}</p>
            <p className={`status ${order.status}`}>
              <strong>Status:</strong> {order.status}
            </p>
          </div>

          <div className="order-items">
            {order.items.map((i, idx) => (
              <div key={idx} className="order-item">
                <p className="item-title">{i.title}</p>
                <p className="item-details">{i.qty} × {i.size}</p>
              </div>
            ))}
          </div>

          {(order.status === "shipped" || order.status === "delivered") && order.service && (
            <div className="tracking-info">
           <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
  Track: {order.service.trackingId}
  <button
  onClick={() => navigator.clipboard.writeText(order.service.trackingId)}
  style={{
    fontSize: "12px",
    padding: "4px 6px",
    cursor: "pointer",
    color: "red",
    background: "transparent",
    border: "none"
  }}
  aria-label="Copy tracking ID"
>
  <svg xmlns="http://www.w3.org/2000/svg"
       width="16" height="16" viewBox="0 0 24 24"
       fill="none" stroke="currentColor" strokeWidth="2"
       strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3H5a2 2 0 0 0-2 2v10" />
    <rect x="7" y="7" width="12" height="12" rx="2" ry="2"></rect>
  </svg>
</button>


</p>
              <a className="tracking-service" href={order.service.link.replace("{trackingId}", order.service.trackingId)}
                target="_blank"
                rel="noopener noreferrer">via {order.service.name}</a>
                <p className="tracking-service-notes">Note:copy your track id and click the service name above for tracking your order</p>
            </div>
          )}
        </div>
      ))}
    </div>
  ) : (
    <p className="no-orders-message">You have no past orders yet.</p>
  )}
</section>

      </div>
    </div>
    </>
  );
};

export default Profile;
