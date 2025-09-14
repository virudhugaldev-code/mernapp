// App.jsx
import { Route, Routes, Navigate } from "react-router-dom";
import "./App.css";
import ProtectedAdmin from "./ProtectedAdmin";
import LayoutAdmin from "./Admin/LayoutAdmin";
import AdminLogin from "./Admin/AdminLogin";
import AdminProducts from "./Admin/subpages/AdminProducts";
import AdminOrders from "./Admin/subpages/AdminOrder";
import AdminStatistics from "./Admin/subpages/AdminStatistics";
import ProductDetail from "./Pages/ProductDetail";
import Cart from "./Pages/Cart";
import MasterLayout from "./Pages/MasterLayout";
import Checkout from "./Pages/Checkout";
import OrderConfirmation from "./Pages/OrderConfirmation";
import TermsCondition from "./Pages/TermsCondition";
import Profile from "./Pages/Profile";
import TestPage from "./Pages/TestPage";
import { createContext, useState, useEffect, useContext } from "react";
export const cartContext = createContext();
import AuthProvider from "./AuthProvider";
import { AuthContext } from "./AuthContext";
import { ProtectedCustomer, PublicOnly } from "./ProtectedCustomer";
import AuthPage from "./Pages/AuthPage";
import AdminBanner from "./Admin/subpages/adminBanner";

const App = () => {
  const [cartItem, setCartItem] = useState(() => {
    const storedCart = localStorage.getItem("cart");
    return storedCart ? JSON.parse(storedCart) : [];
  });
  
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItem));
  }, [cartItem]);

  // ✅ Wrap your entire app's logic in the AuthProvider
  return (
    <AuthProvider>
      <AppContent cartItem={cartItem} setCartItem={setCartItem} />
    </AuthProvider>
  );
};

// ✅ Create a new component to handle the content after AuthProvider is ready
const AppContent = ({ cartItem, setCartItem }) => {
  const { loadingAuth } = useContext(AuthContext);

  if (loadingAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '24px' }}>
        Loading...
      </div>
    );
  }

  return (
    <cartContext.Provider value={{ cartItem, setCartItem }}>
      <div className="app-wrapper">
        <Routes>
          {/* Admin auth */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<ProtectedAdmin />}>
            <Route path="/admin/dashboard/*" element={<LayoutAdmin />}>
              <Route index element={<Navigate to="statistics" replace />} />
              <Route path="statistics" element={<AdminStatistics />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="banners" element={<AdminBanner/>} />
            </Route>
          </Route>
          {/* Public site */}
          <Route path="/" element={<MasterLayout />} />
          <Route path="/testing" element={<TestPage />} />
          <Route path="/product" element={<MasterLayout />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/terms" element={<TermsCondition />} />
          <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
          {/* Customer auth */}
          <Route
            path="/auth"
            element={
              <PublicOnly>
                <AuthPage />
              </PublicOnly>
            }
          />
          {/* Customer profile (protected) */}
          <Route
            path="/profile"
            element={
              <ProtectedCustomer>
                <Profile />
              </ProtectedCustomer>
            }
          />
          {/* 404 */}
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
      </div>
    </cartContext.Provider>
  );
};
export default App;