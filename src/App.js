import React, { useState, useEffect } from 'react';
import { HealthProvider, useHealth } from './contexts/HealthContext';
import Sidebar from './components/Layout/Sidebar';
import MobileNav from './components/Layout/MobileNav';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import ActivityHub from './pages/ActivityHub';
import FoodTracker from './pages/FoodTracker';
import Hydration from './pages/Hydration';
import Timer from './pages/Timer';
import Settings from './pages/Settings';
import ExerciseLibrary from './pages/ExerciseLibrary';
import FilterEngine from './pages/FilterEngine';
import DisciplineAlarms from './pages/DisciplineAlarms';

function AppContent() {
  const { state } = useHealth();
  const [currentPage, setCurrentPage] = useState('dashboard');

  // Show auth page if not authenticated
  if (!state.user.isAuthenticated) {
    return <Auth />;
  }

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
    <HealthProvider>
      <AppContent />
    </HealthProvider>
  );
}

export default App;