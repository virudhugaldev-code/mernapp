import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import '../Styles/adminlayout.css';

const LayoutAdmin = () => (
  <div className="virudhugal-admin-layout">
    <aside className="virudhugal-sidebar">
      <h2 className="virudhugal-admin-header">Admin Panel</h2>
      <div className="virudhugal-nav">
        <NavLink to="/admin/dashboard/statistics" className={({ isActive }) => (isActive ? 'active' : '')}>
          Statistics
        </NavLink>
        <NavLink to="/admin/dashboard/products" className={({ isActive }) => (isActive ? 'active' : '')}>
          Products
        </NavLink>
        <NavLink to="/admin/dashboard/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
          Orders
        </NavLink>
        <NavLink to="/admin/dashboard/banners" className={({ isActive }) => (isActive ? 'active' : '')}>
       Others
        </NavLink>
      </div>
    </aside>
    <main className="virudhugal-main">
      <Outlet />
    </main>
  </div>
);

export default LayoutAdmin;
