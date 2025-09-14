import React from 'react';
import '../../Styles/adminconfirmbox.css';

const AdminConfirmBox = ({ message, onConfirm, onCancel }) => {
  return (
    <div className="admin-confirm-overlay">
      <div className="admin-confirm-box">
        <p>{message}</p>
        <div className="admin-confirm-actions">
          <button className="admin-confirm-yes" onClick={onConfirm}>Yes</button>
          <button className="admin-confirm-no" onClick={onCancel}>No</button>
        </div>
      </div>
    </div>
  );
};

export default AdminConfirmBox;
