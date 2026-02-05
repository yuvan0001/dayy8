import React from 'react';
import { Activity, MapPin, Clock, Zap } from 'lucide-react';
import { useHealth } from '../../contexts/HealthContext';

const ActivitySummary = () => {
  const { computed } = useHealth();
  
  const todayActivities = computed.todayActivities();
  const weeklyStats = computed.weeklyActivitySummary();
  
  // Calculate today's totals by activity type
  const todayStats = {
    walk: todayActivities.filter(a => a.type === 'walk').reduce((sum, a) => sum + a.distance, 0),
    run: todayActivities.filter(a => a.type === 'run').reduce((sum, a) => sum + a.distance, 0),
    ride: todayActivities.filter(a => a.type === 'ride').reduce((sum, a) => sum + a.distance, 0),
    totalTime: todayActivities.reduce((sum, a) => sum + a.duration, 0),
    totalCalories: todayActivities.reduce((sum, a) => sum + a.calories, 0)
  };

  const activityTypes = [
    {
      type: 'walk',
      label: 'Walking',
      icon: '🚶‍♂️',
      distance: todayStats.walk,
      color: 'bg-green-100 text-green-800',
      weeklyDistance: weeklyStats.walk
    },
    {
      type: 'run',
      label: 'Running',
      icon: '🏃‍♂️',
      distance: todayStats.run,
      color: 'bg-blue-100 text-blue-800',
      weeklyDistance: weeklyStats.run
    },
    {
      type: 'ride',
      label: 'Cycling',
      icon: '🚴‍♂️',
      distance: todayStats.ride,
      color: 'bg-purple-100 text-purple-800',
      weeklyDistance: weeklyStats.ride
    }
  ];

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Activity className="w-5 h-5 text-primary-600 mr-2" />
          Today's Activity
        </h3>
      </div>

      {/* Activity Types */}
      <div className="space-y-4 mb-6">
        {activityTypes.map((activity) => (
          <div key={activity.type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.color} mr-3`}>
                <span className="text-lg">{activity.icon}</span>
              </div>
              <div>
                <div className="font-medium text-gray-900">{activity.label}</div>
                <div className="text-xs text-gray-500">
                  Week: {activity.weeklyDistance.toFixed(1)} km
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-gray-900">
                {activity.distance.toFixed(1)} km
              </div>
              <div className="text-xs text-gray-500">today</div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-3 bg-primary-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <Clock className="w-4 h-4 text-primary-600" />
          </div>
          <div className="text-lg font-bold text-primary-600">
            {todayStats.totalTime}
          </div>
          <div className="text-xs text-primary-700">minutes</div>
        </div>
        
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <Zap className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-lg font-bold text-orange-600">
            {todayStats.totalCalories}
          </div>
          <div className="text-xs text-orange-700">calories</div>
        </div>
        
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <MapPin className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-lg font-bold text-blue-600">
            {(todayStats.walk + todayStats.run + todayStats.ride).toFixed(1)}
          </div>
          <div className="text-xs text-blue-700">km total</div>
        </div>
      </div>

      {/* Motivational Message */}
      {todayActivities.length === 0 ? (
        <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-center">
          <div className="text-yellow-800 text-sm">
            No activities logged today. Time to get moving! 💪
          </div>
        </div>
      ) : (
        <div className="mt-4 p-3 bg-primary-50 rounded-lg text-center">
          <div className="text-primary-800 text-sm">
            Great job! You've completed {todayActivities.length} activity{todayActivities.length !== 1 ? 'ies' : ''} today! 🎉
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivitySummary;