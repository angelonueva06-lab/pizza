import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Layout } from './components/Layout';

// Pages (to be created)
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Track from './pages/Track';
import Admin from './pages/Admin';
import Rider from './pages/Rider';
import Login from './pages/Login';

function ProtectedRoute({ children, adminOnly = false, riderOnly = false }: { children: React.ReactNode, adminOnly?: boolean, riderOnly?: boolean }) {
  const { user, loading, isAdmin, isRider } = useAuth();
  const adminMode = localStorage.getItem('admin_mode') === 'true';
  const riderMode = localStorage.getItem('rider_mode') === 'true';

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  
  if (adminOnly) {
    if (isAdmin || adminMode) return <>{children}</>;
    return <Navigate to="/" />;
  }

  if (riderOnly) {
    if (isRider || riderMode) return <>{children}</>;
    return <Navigate to="/" />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              
              <Route path="/checkout" element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              } />
              
              <Route path="/track" element={
                <ProtectedRoute>
                  <Track />
                </ProtectedRoute>
              } />
              
              <Route path="/admin/*" element={
                <ProtectedRoute adminOnly>
                  <Admin />
                </ProtectedRoute>
              } />

              <Route path="/rider/*" element={
                <ProtectedRoute riderOnly>
                  <Rider />
                </ProtectedRoute>
              } />
            </Routes>
          </Layout>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
