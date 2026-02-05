import React, { useState } from 'react';
import { Droplets, Plus, Target, RefreshCw, TrendingUp } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';

const Hydration = () => {
  const { state, actions, computed } = useHealth();
  const [customAmount, setCustomAmount] = useState('');

  const quickAddAmounts = [
    { amount: 250, label: '+250ml', color: 'bg-blue-100 hover:bg-blue-200 text-blue-800' },
    { amount: 500, label: '+500ml', color: 'bg-cyan-100 hover:bg-cyan-200 text-cyan-800' },
    { amount: 750, label: '+750ml', color: 'bg-teal-100 hover:bg-teal-200 text-teal-800' },
  ];

  const handleQuickAdd = (amount) => {
    actions.addWater(amount);
  };

  const handleCustomAdd = (e) => {
    e.preventDefault();
    const amount = parseInt(customAmount);
    if (amount && amount > 0) {
      actions.addWater(amount);
      setCustomAmount('');
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset today\'s water intake?')) {
      actions.resetWater();
    }
  };

  const waterProgress = computed.waterProgress();
  const isGoalReached = state.water.today >= state.user.waterGoal;

  // Calculate bottle fill height
  const bottleFillHeight = Math.min(waterProgress, 100);

  // Get hydration status
  const getHydrationStatus = () => {
    const percentage = waterProgress;
    if (percentage >= 100) return { status: 'Excellent', color: 'text-green-600', message: 'Great job! You\'ve reached your daily goal!' };
    if (percentage >= 75) return { status: 'Good', color: 'text-blue-600', message: 'You\'re doing well! Almost there!' };
    if (percentage >= 50) return { status: 'Fair', color: 'text-yellow-600', message: 'Keep going! You\'re halfway there!' };
    if (percentage >= 25) return { status: 'Low', color: 'text-orange-600', message: 'Time to drink more water!' };
    return { status: 'Very Low', color: 'text-red-600', message: 'You need to hydrate more!' };
  };

  const hydrationStatus = getHydrationStatus();

  // Calculate recommended intake based on activity
  const todayActivities = computed.todayActivities();
  const activityCalories = computed.todayCaloriesBurned();
  const extraWaterNeeded = Math.round(activityCalories * 0.5); // 0.5ml per calorie burned

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Droplets className="w-8 h-8 text-primary-600 mr-3" />
          Hydration Station
        </h1>
        <p className="text-gray-600">
          Track your daily water intake and stay hydrated
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Water Bottle Visualization */}
        <div className="lg:col-span-2">
          <div className="card p-8">
            <div className="flex flex-col items-center">
              {/* Water Bottle */}
              <div className="relative mb-8">
                <div className="w-32 h-64 border-4 border-primary-500 rounded-b-full bg-white relative overflow-hidden">
                  {/* Water Fill */}
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-400 to-blue-400 transition-all duration-1000 ease-out"
                    style={{ height: `${bottleFillHeight}%` }}
                  >
                    {/* Water Animation */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                  </div>
                  
                  {/* Bottle Cap */}
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-16 h-8 bg-primary-600 rounded-t-lg"></div>
                  
                  {/* Water Level Markers */}
                  <div className="absolute right-2 top-0 bottom-0 flex flex-col justify-between py-4">
                    {[100, 75, 50, 25].map((percent) => (
                      <div key={percent} className="flex items-center">
                        <div className="w-2 h-0.5 bg-gray-400"></div>
                        <span className="text-xs text-gray-500 ml-1">{Math.round((percent / 100) * state.user.waterGoal)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Goal Achievement Badge */}
                {isGoalReached && (
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Water Amount Display */}
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-primary-600 mb-2">
                  {state.water.today.toLocaleString()} ml
                </div>
                <div className="text-gray-500">
                  / {state.user.waterGoal.toLocaleString()} ml
                </div>
                <div className={`text-lg font-semibold mt-2 ${hydrationStatus.color}`}>
                  {hydrationStatus.status} ({Math.round(waterProgress)}%)
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-md mb-6">
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all duration-1000 ease-out ${
                      isGoalReached 
                        ? 'bg-gradient-to-r from-green-400 to-green-600' 
                        : 'bg-gradient-to-r from-cyan-400 to-blue-500'
                    }`}
                    style={{ width: `${Math.min(waterProgress, 100)}%` }}
                  />
                </div>
              </div>

              {/* Status Message */}
              <div className="text-center p-4 bg-gray-50 rounded-lg max-w-md">
                <p className={`font-medium ${hydrationStatus.color}`}>
                  {hydrationStatus.message}
                </p>
                {extraWaterNeeded > 0 && (
                  <p className="text-sm text-gray-600 mt-2">
                    💡 Tip: You burned {activityCalories} calories today. Consider drinking an extra {extraWaterNeeded}ml to stay hydrated!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Controls and Stats */}
        <div className="space-y-6">
          {/* Quick Add Controls */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Plus className="w-5 h-5 text-primary-600 mr-2" />
              Add Water
            </h3>
            
            <div className="space-y-3 mb-6">
              {quickAddAmounts.map((item) => (
                <button
                  key={item.amount}
                  onClick={() => handleQuickAdd(item.amount)}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${item.color}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Custom Amount */}
            <form onSubmit={handleCustomAdd} className="space-y-3">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="input-field"
                placeholder="Custom amount (ml)"
                min="1"
              />
              <button type="submit" className="btn-primary w-full">
                Add Custom Amount
              </button>
            </form>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              className="btn-secondary w-full mt-4 flex items-center justify-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Reset Today
            </button>
          </div>

          {/* Hydration Tips */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Target className="w-5 h-5 text-primary-600 mr-2" />
              Hydration Tips
            </h3>
            
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="font-medium text-blue-800 mb-1">💧 Start Early</div>
                <div className="text-blue-700">Drink a glass of water when you wake up</div>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="font-medium text-green-800 mb-1">🏃‍♂️ During Exercise</div>
                <div className="text-green-700">Drink 150-250ml every 15-20 minutes</div>
              </div>
              
              <div className="p-3 bg-yellow-50 rounded-lg">
                <div className="font-medium text-yellow-800 mb-1">🍽️ With Meals</div>
                <div className="text-yellow-700">Have a glass before each meal</div>
              </div>
              
              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="font-medium text-purple-800 mb-1">⏰ Set Reminders</div>
                <div className="text-purple-700">Use hourly reminders to stay consistent</div>
              </div>
            </div>
          </div>

          {/* Daily Stats */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Today's Stats</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Current Intake</span>
                <span className="font-bold text-primary-600">{state.water.today} ml</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Remaining</span>
                <span className="font-bold text-gray-900">
                  {Math.max(0, state.user.waterGoal - state.water.today)} ml
                </span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Progress</span>
                <span className="font-bold text-blue-600">{Math.round(waterProgress)}%</span>
              </div>
              
              {extraWaterNeeded > 0 && (
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm font-medium">Extra Needed</span>
                  <span className="font-bold text-orange-600">+{extraWaterNeeded} ml</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hydration Benefits */}
      <div className="mt-8">
        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-6">Benefits of Proper Hydration</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl mb-2">🧠</div>
              <div className="font-medium text-blue-800">Better Focus</div>
              <div className="text-sm text-blue-600">Improves cognitive function</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl mb-2">💪</div>
              <div className="font-medium text-green-800">More Energy</div>
              <div className="text-sm text-green-600">Prevents fatigue</div>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl mb-2">✨</div>
              <div className="font-medium text-yellow-800">Healthy Skin</div>
              <div className="text-sm text-yellow-600">Maintains skin moisture</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl mb-2">🏃‍♂️</div>
              <div className="font-medium text-purple-800">Better Performance</div>
              <div className="text-sm text-purple-600">Optimizes physical activity</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hydration;