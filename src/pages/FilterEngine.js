import React, { useState, useMemo } from 'react';
import { BarChart3, Filter, Download, Calendar, Activity, Utensils, TrendingUp } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';

const FilterEngine = () => {
  const { state, computed } = useHealth();
  const [filters, setFilters] = useState({
    dateRange: 'last7days',
    activityType: 'all',
    dataType: 'all',
    minCalories: '',
    maxCalories: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });

  const dateRanges = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'last7days', label: 'Last 7 Days' },
    { value: 'last30days', label: 'Last 30 Days' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'lastMonth', label: 'Last Month' },
    { value: 'all', label: 'All Time' }
  ];

  const activityTypes = [
    { value: 'all', label: 'All Activities' },
    { value: 'walk', label: 'Walking' },
    { value: 'run', label: 'Running' },
    { value: 'ride', label: 'Cycling' },
    { value: 'exercise', label: 'Exercise' }
  ];

  const dataTypes = [
    { value: 'all', label: 'All Data' },
    { value: 'activities', label: 'Activities Only' },
    { value: 'food', label: 'Food Only' },
    { value: 'steps', label: 'Steps Only' },
    { value: 'water', label: 'Water Only' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Date' },
    { value: 'calories', label: 'Calories' },
    { value: 'duration', label: 'Duration' },
    { value: 'distance', label: 'Distance' }
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const getDateRange = (range) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (range) {
      case 'today':
        return { start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
      case 'yesterday':
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
        return { start: yesterday, end: today };
      case 'last7days':
        return { start: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000), end: now };
      case 'last30days':
        return { start: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000), end: now };
      case 'thisMonth':
        return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
      case 'lastMonth':
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        return { start: lastMonth, end: lastMonthEnd };
      default:
        return { start: new Date(2020, 0, 1), end: now };
    }
  };

  const filteredData = useMemo(() => {
    const { start, end } = getDateRange(filters.dateRange);
    let results = {
      activities: [],
      foods: [],
      steps: [],
      water: []
    };

    // Filter activities
    if (filters.dataType === 'all' || filters.dataType === 'activities') {
      results.activities = state.activities.filter(activity => {
        const activityDate = new Date(activity.date);
        const matchesDate = activityDate >= start && activityDate <= end;
        const matchesType = filters.activityType === 'all' || activity.type === filters.activityType;
        const matchesCalories = (!filters.minCalories || activity.calories >= parseInt(filters.minCalories)) &&
                               (!filters.maxCalories || activity.calories <= parseInt(filters.maxCalories));
        
        return matchesDate && matchesType && matchesCalories;
      });
    }

    // Filter foods
    if (filters.dataType === 'all' || filters.dataType === 'food') {
      results.foods = state.foods.filter(food => {
        const foodDate = new Date(food.date);
        const matchesDate = foodDate >= start && foodDate <= end;
        const matchesCalories = (!filters.minCalories || food.calories >= parseInt(filters.minCalories)) &&
                               (!filters.maxCalories || food.calories <= parseInt(filters.maxCalories));
        
        return matchesDate && matchesCalories;
      });
    }

    // Filter steps (from history)
    if (filters.dataType === 'all' || filters.dataType === 'steps') {
      results.steps = state.steps.history.filter(step => {
        const stepDate = new Date(step.date);
        return stepDate >= start && stepDate <= end;
      });
    }

    // Filter water (from history)
    if (filters.dataType === 'all' || filters.dataType === 'water') {
      results.water = state.water.history.filter(water => {
        const waterDate = new Date(water.date);
        return waterDate >= start && waterDate <= end;
      });
    }

    // Sort results
    const sortKey = filters.sortBy;
    const sortOrder = filters.sortOrder;
    
    Object.keys(results).forEach(key => {
      results[key].sort((a, b) => {
        let aVal, bVal;
        
        switch (sortKey) {
          case 'date':
            aVal = new Date(a.date);
            bVal = new Date(b.date);
            break;
          case 'calories':
            aVal = a.calories || 0;
            bVal = b.calories || 0;
            break;
          case 'duration':
            aVal = a.duration || 0;
            bVal = b.duration || 0;
            break;
          case 'distance':
            aVal = a.distance || 0;
            bVal = b.distance || 0;
            break;
          default:
            aVal = new Date(a.date);
            bVal = new Date(b.date);
        }
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1;
        } else {
          return aVal < bVal ? 1 : -1;
        }
      });
    });

    return results;
  }, [state, filters]);

  const analytics = useMemo(() => {
    const { activities, foods, steps, water } = filteredData;
    
    return {
      totalActivities: activities.length,
      totalFoods: foods.length,
      totalCaloriesBurned: activities.reduce((sum, a) => sum + (a.calories || 0), 0),
      totalCaloriesConsumed: foods.reduce((sum, f) => sum + f.calories, 0),
      totalDistance: activities.reduce((sum, a) => sum + (a.distance || 0), 0),
      totalDuration: activities.reduce((sum, a) => sum + (a.duration || 0), 0),
      totalSteps: steps.reduce((sum, s) => sum + s.steps, 0),
      totalWater: water.reduce((sum, w) => sum + w.amount, 0),
      avgCaloriesPerDay: foods.length > 0 ? Math.round(foods.reduce((sum, f) => sum + f.calories, 0) / Math.max(1, new Set(foods.map(f => f.date.split('T')[0])).size)) : 0,
      avgStepsPerDay: steps.length > 0 ? Math.round(steps.reduce((sum, s) => sum + s.steps, 0) / steps.length) : 0
    };
  }, [filteredData]);

  const exportToCSV = () => {
    const { activities, foods, steps, water } = filteredData;
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Add headers
    csvContent += "Type,Date,Name,Calories,Duration,Distance,Sets,Reps,Weight,Protein,Carbs,Fats,Steps,Water\n";
    
    // Add activities
    activities.forEach(activity => {
      csvContent += `Activity,${activity.date},${activity.name || activity.type},${activity.calories || 0},${activity.duration || 0},${activity.distance || 0},${activity.sets || ''},${activity.reps || ''},${activity.weight || ''},,,,\n`;
    });
    
    // Add foods
    foods.forEach(food => {
      csvContent += `Food,${food.date},${food.name},${food.calories},,,,,${food.protein || 0},${food.carbs || 0},${food.fats || 0},,\n`;
    });
    
    // Add steps
    steps.forEach(step => {
      csvContent += `Steps,${step.date},Daily Steps,,,,,,,,,${step.steps},\n`;
    });
    
    // Add water
    water.forEach(w => {
      csvContent += `Water,${w.date},Daily Water,,,,,,,,,${w.amount}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `my-step-tracker-data-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setFilters({
      dateRange: 'last7days',
      activityType: 'all',
      dataType: 'all',
      minCalories: '',
      maxCalories: '',
      sortBy: 'date',
      sortOrder: 'desc'
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <BarChart3 className="w-8 h-8 text-primary-600 mr-3" />
          Advanced Filter Engine
        </h1>
        <p className="text-gray-600">
          Analyze your health data with powerful filtering and export capabilities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Controls */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Filter className="w-5 h-5 text-primary-600 mr-2" />
                Filters
              </h3>
              <button
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear All
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                  className="input-field"
                >
                  {dateRanges.map(range => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Activity Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Activity Type
                </label>
                <select
                  value={filters.activityType}
                  onChange={(e) => handleFilterChange('activityType', e.target.value)}
                  className="input-field"
                >
                  {activityTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Data Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Type
                </label>
                <select
                  value={filters.dataType}
                  onChange={(e) => handleFilterChange('dataType', e.target.value)}
                  className="input-field"
                >
                  {dataTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Calorie Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Calorie Range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minCalories}
                    onChange={(e) => handleFilterChange('minCalories', e.target.value)}
                    className="input-field"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxCalories}
                    onChange={(e) => handleFilterChange('maxCalories', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Sort Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="input-field mb-2"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  className="input-field"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>

              {/* Export Button */}
              <button
                onClick={exportToCSV}
                className="btn-primary w-full flex items-center justify-center"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-6">
          {/* Analytics Summary */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 text-primary-600 mr-2" />
              Analytics Summary
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-primary-50 rounded-lg">
                <div className="text-2xl font-bold text-primary-600">
                  {analytics.totalActivities}
                </div>
                <div className="text-sm text-primary-700">Activities</div>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {analytics.totalCaloriesBurned}
                </div>
                <div className="text-sm text-blue-700">Calories Burned</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {analytics.totalCaloriesConsumed}
                </div>
                <div className="text-sm text-orange-700">Calories Consumed</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {analytics.totalDistance.toFixed(1)}
                </div>
                <div className="text-sm text-green-700">km Distance</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {analytics.totalDuration}
                </div>
                <div className="text-sm text-purple-700">Minutes</div>
              </div>
              
              <div className="text-center p-4 bg-cyan-50 rounded-lg">
                <div className="text-2xl font-bold text-cyan-600">
                  {analytics.totalSteps.toLocaleString()}
                </div>
                <div className="text-sm text-cyan-700">Steps</div>
              </div>
              
              <div className="text-center p-4 bg-teal-50 rounded-lg">
                <div className="text-2xl font-bold text-teal-600">
                  {analytics.totalWater}
                </div>
                <div className="text-sm text-teal-700">ml Water</div>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {analytics.totalCaloriesConsumed - analytics.totalCaloriesBurned > 0 ? '+' : ''}
                  {analytics.totalCaloriesConsumed - analytics.totalCaloriesBurned}
                </div>
                <div className="text-sm text-red-700">Net Calories</div>
              </div>
            </div>
          </div>

          {/* Filtered Results */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Filtered Results</h3>
            
            <div className="space-y-6">
              {/* Activities */}
              {(filters.dataType === 'all' || filters.dataType === 'activities') && filteredData.activities.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Activity className="w-4 h-4 text-primary-600 mr-2" />
                    Activities ({filteredData.activities.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {filteredData.activities.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900 capitalize">
                            {activity.name || activity.type}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(activity.date).toLocaleDateString()} • 
                            {activity.duration}min • {activity.distance}km
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-orange-600">{activity.calories} kcal</div>
                          {activity.totalVolume && (
                            <div className="text-xs text-gray-500">{activity.totalVolume}kg volume</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Foods */}
              {(filters.dataType === 'all' || filters.dataType === 'food') && filteredData.foods.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Utensils className="w-4 h-4 text-primary-600 mr-2" />
                    Foods ({filteredData.foods.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {filteredData.foods.map((food) => (
                      <div key={food.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{food.name}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(food.date).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{food.calories} kcal</div>
                          <div className="text-xs text-gray-500">
                            P: {food.protein}g • C: {food.carbs}g • F: {food.fats}g
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Steps */}
              {(filters.dataType === 'all' || filters.dataType === 'steps') && filteredData.steps.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 text-primary-600 mr-2" />
                    Daily Steps ({filteredData.steps.length})
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {filteredData.steps.map((step, index) => (
                      <div key={index} className="p-3 bg-blue-50 rounded-lg text-center">
                        <div className="font-bold text-blue-600">{step.steps.toLocaleString()}</div>
                        <div className="text-xs text-blue-700">{step.date}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Water */}
              {(filters.dataType === 'all' || filters.dataType === 'water') && filteredData.water.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 text-primary-600 mr-2" />
                    Daily Water ({filteredData.water.length})
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {filteredData.water.map((water, index) => (
                      <div key={index} className="p-3 bg-cyan-50 rounded-lg text-center">
                        <div className="font-bold text-cyan-600">{water.amount}ml</div>
                        <div className="text-xs text-cyan-700">{water.date}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {Object.values(filteredData).every(arr => arr.length === 0) && (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No data matches your current filters</p>
                  <p className="text-sm text-gray-400">Try adjusting your filter criteria</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterEngine;