import React from 'react';
import { Calendar, TrendingUp } from 'lucide-react';
import { useHealth } from '../../contexts/HealthContext';

const WeeklyHeatmap = () => {
  const { state } = useHealth();
  
  // Generate last 7 days
  const generateWeekData = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      const dateString = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      // Check if there were activities on this day
      const dayActivities = state.activities.filter(activity => 
        activity.date.startsWith(dateString)
      );
      
      // Check if there were steps recorded on this day
      const daySteps = state.steps.history.find(h => h.date === dateString);
      
      // Calculate activity intensity (0-4 levels)
      const totalCalories = dayActivities.reduce((sum, a) => sum + a.calories, 0);
      const stepGoalMet = daySteps && daySteps.steps >= state.user.stepGoal;
      
      let intensity = 0;
      if (dayActivities.length > 0) intensity += 1;
      if (totalCalories > 200) intensity += 1;
      if (totalCalories > 500) intensity += 1;
      if (stepGoalMet) intensity += 1;
      
      days.push({
        date: dateString,
        dayName,
        intensity,
        activities: dayActivities.length,
        calories: totalCalories,
        steps: daySteps?.steps || 0,
        isToday: i === 0
      });
    }
    
    return days;
  };
  
  const weekData = generateWeekData();
  const totalActiveDays = weekData.filter(day => day.intensity > 0).length;
  const averageCalories = weekData.reduce((sum, day) => sum + day.calories, 0) / 7;
  
  const getIntensityColor = (intensity) => {
    switch (intensity) {
      case 0: return 'bg-gray-100 border-gray-200';
      case 1: return 'bg-primary-100 border-primary-200';
      case 2: return 'bg-primary-300 border-primary-400';
      case 3: return 'bg-primary-500 border-primary-600';
      case 4: return 'bg-primary-700 border-primary-800';
      default: return 'bg-gray-100 border-gray-200';
    }
  };
  
  const getIntensityLabel = (intensity) => {
    switch (intensity) {
      case 0: return 'Rest Day';
      case 1: return 'Light Activity';
      case 2: return 'Moderate Activity';
      case 3: return 'Active Day';
      case 4: return 'Very Active';
      default: return 'Rest Day';
    }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Calendar className="w-5 h-5 text-primary-600 mr-2" />
          Weekly Progress
        </h3>
        <div className="text-sm text-gray-500">
          Last 7 days
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-7 gap-2 mb-6">
        {weekData.map((day, index) => (
          <div key={day.date} className="text-center">
            <div className="text-xs text-gray-500 mb-1">
              {day.dayName}
            </div>
            <div
              className={`
                w-full h-12 rounded-lg border-2 flex items-center justify-center cursor-pointer
                transition-all duration-200 hover:scale-105 hover:shadow-md
                ${getIntensityColor(day.intensity)}
                ${day.isToday ? 'ring-2 ring-primary-400 ring-offset-1' : ''}
              `}
              title={`${day.dayName}: ${getIntensityLabel(day.intensity)} - ${day.activities} activities, ${day.calories} calories`}
            >
              <div className="text-center">
                <div className={`text-xs font-bold ${
                  day.intensity >= 3 ? 'text-white' : 
                  day.intensity >= 1 ? 'text-primary-800' : 'text-gray-400'
                }`}>
                  {day.activities}
                </div>
                <div className={`text-xs ${
                  day.intensity >= 3 ? 'text-white' : 
                  day.intensity >= 1 ? 'text-primary-700' : 'text-gray-400'
                }`}>
                  {day.isToday ? 'Today' : day.date.split('-')[2]}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mb-4">
        <div className="text-xs text-gray-500 mb-2">Activity Level:</div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
            <span className="text-xs text-gray-600">Rest</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-primary-100 border border-primary-200 rounded"></div>
            <span className="text-xs text-gray-600">Light</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-primary-300 border border-primary-400 rounded"></div>
            <span className="text-xs text-gray-600">Moderate</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-primary-500 border border-primary-600 rounded"></div>
            <span className="text-xs text-gray-600">Active</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-primary-700 border border-primary-800 rounded"></div>
            <span className="text-xs text-gray-600">Very Active</span>
          </div>
        </div>
      </div>

      {/* Weekly Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-3 bg-primary-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <TrendingUp className="w-4 h-4 text-primary-600" />
          </div>
          <div className="text-lg font-bold text-primary-600">
            {totalActiveDays}/7
          </div>
          <div className="text-xs text-primary-700">active days</div>
        </div>
        
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <span className="text-orange-600">🔥</span>
          </div>
          <div className="text-lg font-bold text-orange-600">
            {Math.round(averageCalories)}
          </div>
          <div className="text-xs text-orange-700">avg calories/day</div>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="mt-4 p-3 rounded-lg bg-gradient-to-r from-primary-50 to-green-50">
        <div className="text-center text-sm">
          {totalActiveDays >= 5 ? (
            <span className="text-primary-700 font-medium">
              🌟 Excellent consistency! Keep up the great work!
            </span>
          ) : totalActiveDays >= 3 ? (
            <span className="text-primary-600 font-medium">
              💪 Good progress! Try to stay active a few more days.
            </span>
          ) : (
            <span className="text-gray-600 font-medium">
              🎯 Let's aim for more active days this week!
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeeklyHeatmap;