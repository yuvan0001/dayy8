import React, { useState } from 'react';
import { Utensils, Plus, Target, TrendingUp } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';

const FoodTracker = () => {
  const { state, actions, computed } = useHealth();
  const [formData, setFormData] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fats: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.calories) {
      alert('Please enter food name and calories');
      return;
    }

    const food = {
      name: formData.name,
      calories: parseInt(formData.calories),
      protein: parseInt(formData.protein) || 0,
      carbs: parseInt(formData.carbs) || 0,
      fats: parseInt(formData.fats) || 0
    };

    actions.addFood(food);
    
    // Reset form
    setFormData({
      name: '',
      calories: '',
      protein: '',
      carbs: '',
      fats: ''
    });
    
    alert(`${food.name} logged successfully!`);
  };

  const todayMacros = computed.todayMacros();
  const todayFoods = computed.todayFoods();
  
  // Calculate macro goals based on user weight
  const macroGoals = {
    protein: state.user.weight * 2, // 2g per kg
    carbs: state.user.weight * 4,   // 4g per kg
    fats: state.user.weight * 1,    // 1g per kg
    calories: computed.bmr() * 1.5  // BMR * activity factor
  };

  const getMacroPercentage = (current, goal) => {
    return Math.min((current / goal) * 100, 100);
  };

  const quickAddFoods = [
    { name: 'Banana', calories: 105, protein: 1, carbs: 27, fats: 0 },
    { name: 'Apple', calories: 95, protein: 0, carbs: 25, fats: 0 },
    { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fats: 4 },
    { name: 'Brown Rice (1 cup)', calories: 216, protein: 5, carbs: 45, fats: 2 },
    { name: 'Greek Yogurt (1 cup)', calories: 130, protein: 23, carbs: 9, fats: 0 },
    { name: 'Almonds (28g)', calories: 164, protein: 6, carbs: 6, fats: 14 }
  ];

  const handleQuickAdd = (food) => {
    actions.addFood(food);
    alert(`${food.name} added successfully!`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Utensils className="w-8 h-8 text-primary-600 mr-3" />
          Food & Macro Calculator
        </h1>
        <p className="text-gray-600">
          Track your nutrition intake and monitor your macros
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Food Logging Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Manual Food Entry */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-6">Log Food Item</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Food Item
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Grilled Chicken, Apple, etc."
                  required
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Calories
                  </label>
                  <input
                    type="number"
                    name="calories"
                    value={formData.calories}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="150"
                    min="0"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    name="protein"
                    value={formData.protein}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="20"
                    min="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    name="carbs"
                    value={formData.carbs}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="30"
                    min="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fats (g)
                  </label>
                  <input
                    type="number"
                    name="fats"
                    value={formData.fats}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="10"
                    min="0"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full py-3">
                <Plus className="w-5 h-5 mr-2" />
                Log Food Item
              </button>
            </form>
          </div>

          {/* Quick Add Foods */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Add Common Foods</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {quickAddFoods.map((food, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickAdd(food)}
                  className="p-3 text-left bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors border border-gray-200 hover:border-primary-200"
                >
                  <div className="font-medium text-gray-900">{food.name}</div>
                  <div className="text-sm text-gray-500">
                    {food.calories} kcal • P: {food.protein}g • C: {food.carbs}g • F: {food.fats}g
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Macro Summary */}
        <div className="space-y-6">
          {/* Macro Progress */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Target className="w-5 h-5 text-primary-600 mr-2" />
              Daily Macros
            </h3>
            
            <div className="space-y-4">
              {/* Calories */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Calories</span>
                  <span>{todayMacros.calories} / {Math.round(macroGoals.calories)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-500"
                    style={{ width: `${getMacroPercentage(todayMacros.calories, macroGoals.calories)}%` }}
                  />
                </div>
              </div>

              {/* Protein */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Protein</span>
                  <span>{todayMacros.protein}g / {macroGoals.protein}g</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-500"
                    style={{ width: `${getMacroPercentage(todayMacros.protein, macroGoals.protein)}%` }}
                  />
                </div>
              </div>

              {/* Carbs */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Carbs</span>
                  <span>{todayMacros.carbs}g / {macroGoals.carbs}g</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-500"
                    style={{ width: `${getMacroPercentage(todayMacros.carbs, macroGoals.carbs)}%` }}
                  />
                </div>
              </div>

              {/* Fats */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Fats</span>
                  <span>{todayMacros.fats}g / {macroGoals.fats}g</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                    style={{ width: `${getMacroPercentage(todayMacros.fats, macroGoals.fats)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Net Calories Info */}
            <div className="mt-6 p-4 bg-primary-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-primary-800">
                  Net Calories:
                </span>
                <span className="text-lg font-bold text-primary-600">
                  {computed.netCalories()} kcal
                </span>
              </div>
              <div className="text-xs text-primary-600 mt-1">
                Food consumed - Activity burned
              </div>
            </div>
          </div>

          {/* Macro Ratio Pie Chart */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Macro Breakdown</h3>
            
            {todayMacros.calories > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                    <span className="text-sm">Protein</span>
                  </div>
                  <span className="text-sm font-medium">
                    {Math.round((todayMacros.protein * 4 / todayMacros.calories) * 100)}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
                    <span className="text-sm">Carbs</span>
                  </div>
                  <span className="text-sm font-medium">
                    {Math.round((todayMacros.carbs * 4 / todayMacros.calories) * 100)}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-purple-500 rounded mr-2"></div>
                    <span className="text-sm">Fats</span>
                  </div>
                  <span className="text-sm font-medium">
                    {Math.round((todayMacros.fats * 9 / todayMacros.calories) * 100)}%
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">
                No food logged today
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Today's Food Log */}
      <div className="mt-8">
        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-6">Today's Food Log</h3>
          
          {todayFoods.length === 0 ? (
            <div className="text-center py-8">
              <Utensils className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No food logged today</p>
              <p className="text-sm text-gray-400">Start by adding your first meal above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayFoods.map((food) => (
                <div key={food.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{food.name}</h4>
                    <p className="text-sm text-gray-500">
                      {new Date(food.date).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-orange-600">{food.calories} kcal</div>
                    <div className="text-xs text-gray-500">
                      P: {food.protein}g • C: {food.carbs}g • F: {food.fats}g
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

export default FoodTracker;