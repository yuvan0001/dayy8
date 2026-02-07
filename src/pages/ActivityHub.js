import React, { useState } from 'react';
import { Activity, Plus, Clock, MapPin, Zap, Calendar, Map } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';
import RouteMap from '../components/Maps/RouteMap';

const ActivityHub = () => {
  const { state, actions, computed } = useHealth();
  const [activeTab, setActiveTab] = useState('walk');
  const [showMap, setShowMap] = useState(false);
  const [formData, setFormData] = useState({
    duration: '',
    distance: ''
  });

  const activityTypes = [
    { id: 'walk', label: 'Walk', icon: '🚶‍♂️', color: 'bg-green-100 text-green-800' },
    { id: 'run', label: 'Run', icon: '🏃‍♂️', color: 'bg-blue-100 text-blue-800' },
    { id: 'ride', label: 'Ride', icon: '🚴‍♂️', color: 'bg-purple-100 text-purple-800' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.duration || !formData.distance) {
      alert('Please enter both duration and distance');
      return;
    }

    const activity = {
      type: activeTab,
      duration: parseInt(formData.duration),
      distance: parseFloat(formData.distance),
      route: formData.route || null
    };

    actions.addActivity(activity);
    
    // Reset form
    setFormData({ duration: '', distance: '', route: null });
    setShowMap(false);
    
    // Show success message
    alert(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} activity logged successfully!`);
  };

  const handleRouteComplete = (routeData) => {
    setFormData(prev => ({
      ...prev,
      distance: routeData.distance.toFixed(2),
      route: routeData.route
    }));
    setShowMap(false);
    alert(`Route tracked! Distance: ${routeData.distance.toFixed(2)} km`);
  };

  const todayActivities = computed.todayActivities();
  const recentActivities = state.activities.slice(-10).reverse();

  const getActivityIcon = (type) => {
    const activity = activityTypes.find(a => a.id === type);
    return activity ? activity.icon : '🏃‍♂️';
  };

  const calculatePace = (duration, distance) => {
    return distance > 0 ? (duration / distance).toFixed(2) : '0.00';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Activity className="w-8 h-8 text-primary-600 mr-3" />
          Activity Hub
        </h1>
        <p className="text-gray-600">
          Log your workouts and track your fitness activities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Logging Form */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-6">Log New Activity</h2>
            
            {/* Activity Type Tabs */}
            <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
              {activityTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setActiveTab(type.id)}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === type.id
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-2">{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>

            {/* Activity Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-2" />
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="30"
                    min="1"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-2" />
                    Distance (km)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      name="distance"
                      value={formData.distance}
                      onChange={handleInputChange}
                      className="input-field flex-1"
                      placeholder="5.0"
                      step="0.1"
                      min="0.1"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowMap(!showMap)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      title="Track route with GPS"
                    >
                      <Map className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Map Component */}
              {showMap && (
                <div className="mt-6">
                  <RouteMap 
                    activityType={activeTab}
                    onRouteComplete={handleRouteComplete}
                  />
                </div>
              )}

              {/* Estimated Calories */}
              {formData.duration && formData.distance && (
                <div className="p-4 bg-primary-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-primary-800">
                      Estimated Calories Burned:
                    </span>
                    <span className="text-lg font-bold text-primary-600">
                      {(() => {
                        const duration = parseInt(formData.duration);
                        const distance = parseFloat(formData.distance);
                        const weight = state.user.weight;
                        let met = 3.5;
                        
                        switch(activeTab) {
                          case 'walk': met = 3.5; break;
                          case 'run': 
                            const pace = duration / distance;
                            met = pace < 6 ? 11.5 : pace < 7 ? 9.8 : 8.3;
                            break;
                          case 'ride': 
                            const speed = (distance / duration) * 60;
                            met = speed > 25 ? 12 : speed > 20 ? 10 : 7.5;
                            break;
                        }
                        
                        return Math.round((met * weight * duration) / 60);
                      })()} kcal
                    </span>
                  </div>
                  <div className="text-xs text-primary-600 mt-1">
                    Pace: {formData.distance > 0 ? calculatePace(formData.duration, formData.distance) : '0.00'} min/km
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3">
                <Plus className="w-5 h-5 mr-2" />
                Log {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Activity
              </button>
            </form>
          </div>
        </div>

        {/* Today's Summary */}
        <div className="space-y-6">
          {/* Today's Stats */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Calendar className="w-5 h-5 text-primary-600 mr-2" />
              Today's Summary
            </h3>
            
            <div className="space-y-4">
              {activityTypes.map((type) => {
                const todayDistance = todayActivities
                  .filter(a => a.type === type.id)
                  .reduce((sum, a) => sum + a.distance, 0);
                
                return (
                  <div key={type.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${type.color} mr-3`}>
                        <span className="text-lg">{type.icon}</span>
                      </div>
                      <span className="font-medium">{type.label}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {todayDistance.toFixed(1)} km
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total Stats */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-primary-50 rounded-lg">
                  <div className="text-lg font-bold text-primary-600">
                    {computed.todayCaloriesBurned()}
                  </div>
                  <div className="text-xs text-primary-700">calories burned</div>
                </div>
                
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {todayActivities.length}
                  </div>
                  <div className="text-xs text-blue-700">activities</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="mt-8">
        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-6">Recent Activities</h3>
          
          {recentActivities.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No activities logged yet</p>
              <p className="text-sm text-gray-400">Start by logging your first activity above!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                      <span className="text-xl">{getActivityIcon(activity.type)}</span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 capitalize">
                        {activity.type}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {new Date(activity.date).toLocaleDateString()} • {activity.duration} min • {activity.distance} km
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-900">
                          {calculatePace(activity.duration, activity.distance)} min/km
                        </div>
                        <div className="text-xs text-gray-500">pace</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-sm font-bold text-orange-600 flex items-center">
                          <Zap className="w-4 h-4 mr-1" />
                          {activity.calories}
                        </div>
                        <div className="text-xs text-gray-500">kcal</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityHub;