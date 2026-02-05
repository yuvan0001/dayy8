import React from 'react';
import { 
  Home, 
  Activity, 
  Utensils, 
  Droplets, 
  Timer, 
  Settings
} from 'lucide-react';

const MobileNav = ({ currentPage, onPageChange }) => {
  const mobileMenuItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'food', label: 'Food', icon: Utensils },
    { id: 'hydration', label: 'Water', icon: Droplets },
    { id: 'timer', label: 'Timer', icon: Timer },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="mobile-nav lg:hidden">
      <div className="flex justify-around">
        {mobileMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`mobile-nav-item ${
                isActive 
                  ? 'text-primary-600' 
                  : 'text-gray-500 hover:text-primary-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="mt-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileNav;