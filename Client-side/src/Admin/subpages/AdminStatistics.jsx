// File: src/pages/AdminStatistics.jsx

import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const AdminStatistics = () => {
  const [viewData, setViewData] = useState([]);
  const [orderData, setOrderData] = useState([]);
  const [topViewed, setTopViewed] = useState([]);
  const [isError, setIsError] = useState(false);
  // Mock data fetch
useEffect(() => {
  const fetchStats = async () => {
    try {
      const res = await fetch('http://localhost:8000/product/stats/monthly');
      
      // Check if the response is successful (status 200-299)
      if (!res.ok) {
        throw new Error('Server error: ' + res.status);
      }

      const data = await res.json();
      
      setViewData(data.viewData || []);
      setOrderData(data.orderData || []);
      setTopViewed(data.topViewed || []);

    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      setIsError(true); // Set the error state to true
    }
  };

  fetchStats();
}, []);

  return (
    <div className="p-6 space-y-10">
      <h1 className="text-3xl font-bold">📊 Admin Statistics</h1>

      {/* Visitors Graph */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Site Visitors</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={viewData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="views" stroke="#371e4bff" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Orders Graph */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Ordered Products</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={orderData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="orders" fill="#D4AF37" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Viewed Products */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Top Viewed Products</h2>
        <table className="min-w-full text-left border">
          <thead>
            <tr className="bg-ivory border-b">
              <th className="p-3">Product Name</th>
              <th className="p-3">Views</th>
            </tr>
          </thead>
          <tbody>
            {topViewed.map((product, index) => (
              <tr key={index} className="border-t">
                <td className="p-3">{product.name}</td>
                <td className="p-3">{product.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminStatistics;
