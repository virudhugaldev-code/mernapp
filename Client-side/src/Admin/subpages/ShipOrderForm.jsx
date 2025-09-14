// ShipOrderForm.jsx
import React, { useEffect, useState } from "react";
import "../../Styles/shiporderform.css";

const ShipOrderForm = ({ orderId, onSuccess, onCancel }) => {
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [newService, setNewService] = useState({ name: "", link: "" });
  const [addingService, setAddingService] = useState(false);
  const token = sessionStorage.getItem("accessToken");
  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
  try {
    const res = await fetch("http://localhost:8000/admin/services",{
                    headers: {
                 "Authorization": `Bearer ${token}`
            }        
    });
    const data = await res.json();
    console.log("Frontend token:", token);

    // make sure it's always an array
    setServices(data.services || []);
  } catch (err) {
    console.error("Error fetching services", err);
  }
};


  const handleAddService = async () => {
  if (!newService.name || !newService.link) {
    alert("Enter both name and link!");
    return;
  }
  try {
    const res = await fetch("http://localhost:8000/admin/services", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
     },    
      body: JSON.stringify(newService),
    });
    const { service } = await res.json();   // ✅ only take the service object
    setServices([...services, service]);
    setServiceId(service._id);
    setNewService({ name: "", link: "" });
    setAddingService(false);
  } catch (err) {
    console.error("Error adding service", err);
  }
};


  const handleDeleteService = async (id) => {
  if (!window.confirm("Are you sure you want to delete this service?")) return;
  try {
    const res = await fetch(`http://localhost:8000/admin/services/${id}`, {
      method: "DELETE",
      headers: {
            "Authorization": `Bearer ${token}`
          }
    });
    if (res.ok) {
      setServices(services.filter((s) => s._id !== id));
      if (serviceId === id) setServiceId("");
    } else {
      alert("Failed to delete service");
    }
  } catch (err) {
    console.error("Error deleting service", err);
  }
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!serviceId || !trackingId) {
      alert("Please select a service and enter tracking ID.");
      return;
    }
    try {
      const res = await fetch(
        `http://localhost:8000/admin/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
             "Content-Type": "application/json" ,
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({status: 'shipped', serviceId, trackingId }),
        }
      );
      if (res.ok) {
        onSuccess();
      } else {
        alert("Failed to update order");
      }
    } catch (err) {
      console.error("Error shipping order", err);
    }
  };

  return (
    <div className="ship-overlay">
      <div className="ship-card">
        <h2>Ship Order</h2>

        <form onSubmit={handleSubmit} className="ship-form">
          <label>Shipping Service</label>
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
          >
            <option value="">-- Select a Service --</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          {addingService ? (
            <div className="new-service-box">
              <input
                type="text"
                placeholder="Service Name"
                value={newService.name}
                onChange={(e) =>
                  setNewService({ ...newService, name: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Service Link"
                value={newService.link}
                onChange={(e) =>
                  setNewService({ ...newService, link: e.target.value })
                }
              />
              <button
                type="button"
                className="btn-small"
                onClick={handleAddService}
              >
                Save
              </button>
              <button
                type="button"
                className="btn-small btn-cancel"
                onClick={() => setAddingService(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-link"
              onClick={() => setAddingService(true)}
            >
              + Add New Service
            </button>
          )}

          {/* Service list with delete option */}
          <div className="service-list">
            {services.map((s) => (
              <div key={s._id} className="service-row">
                <span>{s.name}</span>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => handleDeleteService(s._id)}
                >
                  🗑
                </button>
              </div>
            ))}
          </div>

          <label>Tracking ID</label>
          <input
            type="text"
            placeholder="Enter tracking ID"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
          />

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Confirm & Ship
            </button>
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShipOrderForm;
