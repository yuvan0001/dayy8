import React from 'react';
import { Flame, TrendingUp, TrendingDown } from 'lucide-react';
import { useHealth } from '../../contexts/HealthContext';

const CalorieGauge = () => {
  const { computed } = useHealth();
  
  const netCalories = computed.netCalories();
  const caloriesConsumed = computed.todayCaloriesConsumed();
  const caloriesBurned = computed.todayCaloriesBurned();
  
  // Calculate gauge percentage (0-100)
  const maxCalories = 2500; // Maximum for gauge display
  const gaugePercentage = Math.min(Math.abs(netCalories) / maxCalories * 100, 100);
  
  // Determine gauge color based on net calories
  const getGaugeColor = () => {
    if (netCalories > 500) return 'text-red-500';
    if (netCalories > 0) return 'text-yellow-500';
    if (netCalories > -500) return 'text-primary-500';
    return 'text-blue-500';
  };
  
  const getGaugeGradient = () => {
    if (netCalories > 500) return 'from-red-400 to-red-600';
    if (netCalories > 0) return 'from-yellow-400 to-yellow-600';
    if (netCalories > -500) return 'from-primary-400 to-primary-600';
    return 'from-blue-400 to-blue-600';
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Flame className="w-5 h-5 text-primary-600 mr-2" />
          Net Calories
        </h3>
      </div>

      {/* Circular Gauge */}
      <div className="flex justify-center mb-6">
        <div className="relative w-40 h-40">
          {/* Background Circle */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-200"
            />
            {/* Progress Circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="url(#gaugeGradient)"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${gaugePercentage * 2.51} 251`}
              className="transition-all duration-1000 ease-out"
            />
            {/* Gradient Definition */}
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" className={`${getGaugeGradient().split(' ')[0].replace('from-', 'stop-')}`} />
                <stop offset="100%" className={`${getGaugeGradient().split(' ')[1].replace('to-', 'stop-')}`} />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`text-2xl font-bold ${getGaugeColor()}`}>
              {netCalories > 0 ? '+' : ''}{netCalories}
            </div>
            <div className="text-xs text-gray-500">kcal</div>
          </div>
        </div>
      </div>

      {/* Calorie Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
          <div className="flex items-center">
            <TrendingUp className="w-4 h-4 text-green-600 mr-2" />
            <span className="text-sm font-medium text-green-800">Food Consumed</span>
          </div>
          <span className="text-sm font-bold text-green-600">
            +{caloriesConsumed} kcal
          </span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center">
            <TrendingDown className="w-4 h-4 text-blue-600 mr-2" />
            <span className="text-sm font-medium text-blue-800">Activity Burned</span>
          </div>
          <span className="text-sm font-bold text-blue-600">
            -{caloriesBurned} kcal
          </span>
        </div>
      </div>

      {/* Status Message */}
      <div className="mt-4 p-3 rounded-lg bg-gray-50">
        <div className="text-center text-sm">
          {netCalories > 500 && (
            <span className="text-red-600 font-medium">
              High calorie surplus - consider more activity
            </span>
          )}
          {netCalories > 0 && netCalories <= 500 && (
            <span className="text-yellow-600 font-medium">
              Moderate calorie surplus - good for muscle gain
            </span>
          )}
          {netCalories <= 0 && netCalories > -500 && (
            <span className="text-primary-600 font-medium">
              Balanced calories - great for maintenance
            </span>
          )}
          {netCalories <= -500 && (
            <span className="text-blue-600 font-medium">
              Calorie deficit - good for weight loss
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalorieGauge;