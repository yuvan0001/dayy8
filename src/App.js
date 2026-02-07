import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HealthProvider, useHealth } from './contexts/HealthContext';
import Sidebar from './components/Layout/Sidebar';
import MobileNav from './components/Layout/MobileNav';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ActivityHub from './pages/ActivityHub';
import FoodTracker from './pages/FoodTracker';
import Hydration from './pages/Hydration';
import Timer from './pages/Timer';
import Settings from './pages/Settings';
import ExerciseLibrary from './pages/ExerciseLibrary';
import FilterEngine from './pages/FilterEngine';
import DisciplineAlarms from './pages/DisciplineAlarms';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { state } = useHealth();
  
  if (!state.user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

// Public Route Component (redirects to dashboard if already logged in)
function PublicRoute({ children }) {
  const { state } = useHealth();
  
  if (state.user.isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return children;
}

// Main App Layout
function AppLayout() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'activity':
        return <ActivityHub />;
      case 'food':
        return <FoodTracker />;
      case 'hydration':
        return <Hydration />;
      case 'timer':
        return <Timer />;
      case 'exercise':
        return <ExerciseLibrary />;
      case 'filters':
        return <FilterEngine />;
      case 'alarms':
        return <DisciplineAlarms />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar for desktop */}
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      
      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col overflow-hidden">
        {/* Main content area */}
        <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          {renderPage()}
        </main>
        
        {/* Mobile navigation */}
        <MobileNav currentPage={currentPage} onPageChange={setCurrentPage} />
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <HealthProvider>
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          
          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </HealthProvider>
    </Router>
  );
}

export default App;