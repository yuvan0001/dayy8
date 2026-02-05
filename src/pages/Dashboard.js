import React from 'react';
import StepCounter from '../components/Dashboard/StepCounter';
import CalorieGauge from '../components/Dashboard/CalorieGauge';
import ActivitySummary from '../components/Dashboard/ActivitySummary';
import WeeklyHeatmap from '../components/Dashboard/WeeklyHeatmap';
import { useHealth } from '../contexts/HealthContext';

const Dashboard = () => {
  const { state, computed } = useHealth();
  
  const currentHour = new Date().getHours();
  const getGreeting = () => {
    if (currentHour < 12) return 'Good morning';
    if (currentHour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {getGreeting()}, {state.user.email?.split('@')[0] || 'User'}! 👋
        </h1>
        <p className="text-gray-600">
          Here's your health overview for today
        </p>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{state.steps.today.toLocaleString()}</div>
          <div className="text-primary-100 text-sm">Steps Today</div>
        </div>
        
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{computed.todayCaloriesBurned()}</div>
          <div className="text-blue-100 text-sm">Calories Burned</div>
        </div>
        
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{computed.todayCaloriesConsumed()}</div>
          <div className="text-orange-100 text-sm">Calories Consumed</div>
        </div>
        
        <div className="bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{state.water.today}</div>
          <div className="text-cyan-100 text-sm">ml Water</div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Step Counter */}
        <div className="xl:col-span-1">
          <StepCounter />
        </div>

        {/* Calorie Gauge */}
        <div className="xl:col-span-1">
          <CalorieGauge />
        </div>

        {/* Activity Summary */}
        <div className="xl:col-span-1">
          <ActivitySummary />
        </div>

        {/* Weekly Heatmap - Full Width */}
        <div className="lg:col-span-2 xl:col-span-3">
          <WeeklyHeatmap />
        </div>
      </div>

      {/* BMR Info Card */}
      <div className="mt-6">
        <div className="card p-6 bg-gradient-to-r from-gray-50 to-primary-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Your Basal Metabolic Rate (BMR)
              </h3>
              <p className="text-gray-600 text-sm">
                Calories your body burns at rest
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary-600">
                {computed.bmr()}
              </div>
              <div className="text-sm text-gray-500">kcal/day</div>
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-500">
            Calculated using the Mifflin-St Jeor equation based on your profile
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;