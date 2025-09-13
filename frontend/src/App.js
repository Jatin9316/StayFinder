import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Components
import Layout from './components/Layout/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ListingDetail from './pages/ListingDetail';
import Profile from './pages/Profile';
import HostDashboard from './pages/Host/Dashboard';
import CreateListing from './pages/Host/CreateListing';
import EditListing from './pages/Host/EditListing';
import MyBookings from './pages/MyBookings';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Host Route wrapper
const HostRoute = ({ children }) => {
  const { isHost, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return isHost ? children : <Navigate to="/profile" />;
};

function App() {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Layout>
      <Routes>        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        
        {/* Protected routes */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/my-bookings" 
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          } 
        />
        
        {/* Host routes */}
        <Route 
          path="/host/dashboard" 
          element={
            <ProtectedRoute>
              <HostRoute>
                <HostDashboard />
              </HostRoute>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/host/create-listing" 
          element={
            <ProtectedRoute>
              <HostRoute>
                <CreateListing />
              </HostRoute>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/host/edit-listing/:id" 
          element={
            <ProtectedRoute>
              <HostRoute>
                <EditListing />
              </HostRoute>
            </ProtectedRoute>
          } 
        />
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

export default App;
