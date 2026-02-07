import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Target, Palette, Bell, Save, Calculator, LogOut } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

const Settings = () => {
  const { state, actions, computed } = useHealth();
  const [formData, setFormData] = useState({
    weight: state.user.weight,
    height: state.user.height,
    age: state.user.age,
    gender: state.user.gender,
    stepGoal: state.user.stepGoal,
    waterGoal: state.user.waterGoal
  });
  const [activeTab, setActiveTab] = useState('profile');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      // Update user profile in context
      actions.updateProfile({
        weight: parseInt(formData.weight),
        height: parseInt(formData.height),
        age: parseInt(formData.age),
        gender: formData.gender
      });

      // Update goals
      actions.setStepGoal(parseInt(formData.stepGoal));
      actions.setWaterGoal(parseInt(formData.waterGoal));

      // Update Firestore if user is authenticated
      if (state.user.isAuthenticated && state.user.id) {
        const { doc, updateDoc } = await import('firebase/firestore');
        const { db } = await import('../config/firebase');
        
        const userDocRef = doc(db, 'users', state.user.id);
        await updateDoc(userDocRef, {
          weight: parseInt(formData.weight),
          height: parseInt(formData.height),
          age: parseInt(formData.age),
          gender: formData.gender,
          stepGoal: parseInt(formData.stepGoal),
          waterGoal: parseInt(formData.waterGoal),
          updatedAt: new Date().toISOString()
        });
      }

      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
      actions.resetData();
      alert('All data has been reset.');
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      try {
        await signOut(auth);
        // Navigation will be handled by auth state listener
      } catch (error) {
        console.error('Logout error:', error);
        alert('Failed to logout. Please try again.');
      }
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell }
  ];

  const bmr = computed.bmr();
  const tdee = Math.round(bmr * 1.5); // Moderate activity level

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <SettingsIcon className="w-8 h-8 text-primary-600 mr-3" />
          Global Settings
        </h1>
        <p className="text-gray-600">
          Customize your experience and manage your profile
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="card p-4">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-primary-100 text-primary-800 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          {/* Profile Settings */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="card p-6">
                <h2 className="text-xl font-semibold mb-6 flex items-center">
                  <User className="w-6 h-6 text-primary-600 mr-2" />
                  Profile Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={state.user.email}
                      className="input-field bg-gray-50"
                      disabled
                    />
                    <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      className="input-field"
                      min="30"
                      max="300"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleInputChange}
                      className="input-field"
                      min="100"
                      max="250"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Age (years)
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      className="input-field"
                      min="13"
                      max="120"
                    />
                  </div>
                </div>
              </div>

              {/* BMR Calculator */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Calculator className="w-5 h-5 text-primary-600 mr-2" />
                  Metabolic Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-primary-50 rounded-lg">
                    <div className="text-2xl font-bold text-primary-600">{bmr}</div>
                    <div className="text-sm text-primary-700">BMR (kcal/day)</div>
                    <div className="text-xs text-gray-600 mt-1">Basal Metabolic Rate</div>
                  </div>
                  
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{tdee}</div>
                    <div className="text-sm text-blue-700">TDEE (kcal/day)</div>
                    <div className="text-xs text-gray-600 mt-1">Total Daily Energy</div>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {(formData.weight / Math.pow(formData.height / 100, 2)).toFixed(1)}
                    </div>
                    <div className="text-sm text-green-700">BMI</div>
                    <div className="text-xs text-gray-600 mt-1">Body Mass Index</div>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <strong>BMR Formula:</strong> Mifflin-St Jeor equation - 
                    (10 × weight) + (6.25 × height) - (5 × age) + {formData.gender === 'male' ? '5' : '-161'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Goals Settings */}
          {activeTab === 'goals' && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <Target className="w-6 h-6 text-primary-600 mr-2" />
                Daily Goals
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Step Goal
                  </label>
                  <input
                    type="number"
                    name="stepGoal"
                    value={formData.stepGoal}
                    onChange={handleInputChange}
                    className="input-field"
                    min="1000"
                    max="50000"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended: 8,000-12,000 steps per day
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Water Goal (ml)
                  </label>
                  <input
                    type="number"
                    name="waterGoal"
                    value={formData.waterGoal}
                    onChange={handleInputChange}
                    className="input-field"
                    min="500"
                    max="5000"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended: 2,000-3,000ml per day (8-12 glasses)
                  </p>
                </div>

                {/* Goal Recommendations */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Personalized Recommendations</h4>
                  <div className="space-y-2 text-sm text-blue-700">
                    <div>• Steps: {Math.round(formData.weight * 150)} steps (based on your weight)</div>
                    <div>• Water: {Math.round(formData.weight * 35)}ml (35ml per kg body weight)</div>
                    <div>• Calories: {Math.round(bmr * 1.2)}-{Math.round(bmr * 1.9)} kcal (based on activity level)</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preferences */}
          {activeTab === 'preferences' && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <Palette className="w-6 h-6 text-primary-600 mr-2" />
                App Preferences
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Theme
                  </label>
                  <select className="input-field">
                    <option value="light">Light Theme</option>
                    <option value="dark">Dark Theme (Coming Soon)</option>
                    <option value="auto">Auto (System)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Units
                  </label>
                  <select className="input-field">
                    <option value="metric">Metric (kg, cm, km)</option>
                    <option value="imperial">Imperial (lbs, ft, miles)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <select className="input-field">
                    <option value="en">English</option>
                    <option value="es">Español (Coming Soon)</option>
                    <option value="fr">Français (Coming Soon)</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-gray-700">Display Options</h4>
                  
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                    <span className="ml-2 text-sm text-gray-700">Show progress animations</span>
                  </label>
                  
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                    <span className="ml-2 text-sm text-gray-700">Enable sound effects</span>
                  </label>
                  
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                    <span className="ml-2 text-sm text-gray-700">Show motivational messages</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <Bell className="w-6 h-6 text-primary-600 mr-2" />
                Notification Settings
              </h2>
              
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700">Activity Reminders</h4>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Hourly step reminders</span>
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Water intake reminders</span>
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Workout reminders</span>
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  </label>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700">Achievement Notifications</h4>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Daily goal achievements</span>
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Weekly progress summaries</span>
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Personal records</span>
                    <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
                  </label>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700">Quiet Hours</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Time
                      </label>
                      <input type="time" className="input-field" defaultValue="22:00" />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Time
                      </label>
                      <input type="time" className="input-field" defaultValue="07:00" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-between items-center mt-6">
            <div className="flex space-x-3">
              <button
                onClick={handleLogout}
                className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Logout
              </button>
              
              <button
                onClick={handleReset}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Reset All Data
              </button>
            </div>
            
            <button
              onClick={handleSave}
              className="btn-primary flex items-center"
            >
              <Save className="w-5 h-5 mr-2" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;