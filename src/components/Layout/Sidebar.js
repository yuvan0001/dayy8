import React from 'react';
import { 
  Home, 
  Activity, 
  Utensils, 
  Droplets, 
  Timer, 
  Dumbbell, 
  Bell, 
  BarChart3, 
  Settings,
  LogOut,
  User
} from 'lucide-react';
import { useHealth } from '../../contexts/HealthContext';

const Sidebar = ({ currentPage, onPageChange }) => {
  const { state, actions } = useHealth();
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'activity', label: 'Activity Hub', icon: Activity },
    { id: 'food', label: 'Food & Macros', icon: Utensils },
    { id: 'hydration', label: 'Hydration', icon: Droplets },
    { id: 'timer', label: 'Timer', icon: Timer },
    { id: 'exercise', label: 'Exercise Library', icon: Dumbbell },
    { id: 'filters', label: 'Filter Engine', icon: BarChart3 },
    { id: 'alarms', label: 'Discipline Alarms', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    actions.logout();
  };

  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gradient">MY STEP</span>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {state.user.email || 'User'}
            </p>
            <p className="text-xs text-gray-500">
              Goal: {state.user.stepGoal.toLocaleString()} steps
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`nav-link w-full text-left ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="nav-link w-full text-left text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;