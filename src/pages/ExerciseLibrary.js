import React, { useState } from 'react';
import { Dumbbell, Plus, Clock, Target, TrendingUp, BarChart3 } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';

const ExerciseLibrary = () => {
  const { state, actions } = useHealth();
  const [activeCategory, setActiveCategory] = useState('strength');
  const [showAddModal, setShowAddModal] = useState(false);
  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    category: 'strength',
    sets: '',
    reps: '',
    weight: '',
    duration: ''
  });

  const exerciseCategories = [
    { id: 'strength', label: 'Strength Training', icon: '💪', color: 'bg-red-100 text-red-800' },
    { id: 'cardio', label: 'Cardio', icon: '❤️', color: 'bg-blue-100 text-blue-800' },
    { id: 'flexibility', label: 'Flexibility', icon: '🧘‍♀️', color: 'bg-purple-100 text-purple-800' },
    { id: 'sports', label: 'Sports', icon: '⚽', color: 'bg-green-100 text-green-800' }
  ];

  const exerciseDatabase = {
    strength: [
      { name: 'Push-ups', muscle: 'Chest, Triceps', difficulty: 'Beginner', equipment: 'Bodyweight' },
      { name: 'Squats', muscle: 'Legs, Glutes', difficulty: 'Beginner', equipment: 'Bodyweight' },
      { name: 'Deadlifts', muscle: 'Back, Legs', difficulty: 'Intermediate', equipment: 'Barbell' },
      { name: 'Bench Press', muscle: 'Chest, Triceps', difficulty: 'Intermediate', equipment: 'Barbell' },
      { name: 'Pull-ups', muscle: 'Back, Biceps', difficulty: 'Intermediate', equipment: 'Pull-up Bar' },
      { name: 'Lunges', muscle: 'Legs, Glutes', difficulty: 'Beginner', equipment: 'Bodyweight' },
      { name: 'Planks', muscle: 'Core', difficulty: 'Beginner', equipment: 'Bodyweight' },
      { name: 'Bicep Curls', muscle: 'Biceps', difficulty: 'Beginner', equipment: 'Dumbbells' }
    ],
    cardio: [
      { name: 'Jumping Jacks', muscle: 'Full Body', difficulty: 'Beginner', equipment: 'Bodyweight' },
      { name: 'Burpees', muscle: 'Full Body', difficulty: 'Advanced', equipment: 'Bodyweight' },
      { name: 'Mountain Climbers', muscle: 'Core, Cardio', difficulty: 'Intermediate', equipment: 'Bodyweight' },
      { name: 'High Knees', muscle: 'Legs, Cardio', difficulty: 'Beginner', equipment: 'Bodyweight' },
      { name: 'Jump Rope', muscle: 'Full Body', difficulty: 'Intermediate', equipment: 'Jump Rope' },
      { name: 'Box Jumps', muscle: 'Legs, Cardio', difficulty: 'Intermediate', equipment: 'Box/Platform' }
    ],
    flexibility: [
      { name: 'Forward Fold', muscle: 'Hamstrings, Back', difficulty: 'Beginner', equipment: 'None' },
      { name: 'Downward Dog', muscle: 'Full Body', difficulty: 'Beginner', equipment: 'Yoga Mat' },
      { name: 'Pigeon Pose', muscle: 'Hips, Glutes', difficulty: 'Intermediate', equipment: 'Yoga Mat' },
      { name: 'Cat-Cow Stretch', muscle: 'Spine, Core', difficulty: 'Beginner', equipment: 'Yoga Mat' },
      { name: 'Child\'s Pose', muscle: 'Back, Shoulders', difficulty: 'Beginner', equipment: 'Yoga Mat' },
      { name: 'Warrior Pose', muscle: 'Legs, Core', difficulty: 'Intermediate', equipment: 'Yoga Mat' }
    ],
    sports: [
      { name: 'Basketball Shooting', muscle: 'Arms, Core', difficulty: 'Intermediate', equipment: 'Basketball' },
      { name: 'Tennis Serves', muscle: 'Arms, Core', difficulty: 'Intermediate', equipment: 'Tennis Racket' },
      { name: 'Soccer Drills', muscle: 'Legs, Cardio', difficulty: 'Intermediate', equipment: 'Soccer Ball' },
      { name: 'Swimming Laps', muscle: 'Full Body', difficulty: 'Intermediate', equipment: 'Pool' },
      { name: 'Volleyball Spikes', muscle: 'Arms, Core', difficulty: 'Intermediate', equipment: 'Volleyball' }
    ]
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setExerciseForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddExercise = (e) => {
    e.preventDefault();
    
    if (!exerciseForm.name) {
      alert('Please enter exercise name');
      return;
    }

    // Calculate total volume for strength exercises
    let totalVolume = 0;
    if (exerciseForm.category === 'strength' && exerciseForm.sets && exerciseForm.reps && exerciseForm.weight) {
      totalVolume = parseInt(exerciseForm.sets) * parseInt(exerciseForm.reps) * parseFloat(exerciseForm.weight);
    }

    const exercise = {
      id: Date.now(),
      name: exerciseForm.name,
      category: exerciseForm.category,
      sets: parseInt(exerciseForm.sets) || 0,
      reps: parseInt(exerciseForm.reps) || 0,
      weight: parseFloat(exerciseForm.weight) || 0,
      duration: parseInt(exerciseForm.duration) || 0,
      totalVolume: totalVolume,
      date: new Date().toISOString()
    };

    // Add to activities (reusing the activity system)
    actions.addActivity({
      type: 'exercise',
      name: exercise.name,
      category: exercise.category,
      duration: exercise.duration || 30, // Default 30 minutes if not specified
      distance: 0, // Not applicable for exercises
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weight,
      totalVolume: exercise.totalVolume
    });

    // Reset form
    setExerciseForm({
      name: '',
      category: 'strength',
      sets: '',
      reps: '',
      weight: '',
      duration: ''
    });
    
    setShowAddModal(false);
    alert(`${exercise.name} logged successfully!`);
  };

  const quickAddExercise = (exercise) => {
    setExerciseForm({
      name: exercise.name,
      category: activeCategory,
      sets: activeCategory === 'strength' ? '3' : '',
      reps: activeCategory === 'strength' ? '10' : '',
      weight: activeCategory === 'strength' ? '20' : '',
      duration: activeCategory !== 'strength' ? '30' : ''
    });
    setShowAddModal(true);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get today's exercises
  const todayExercises = state.activities.filter(activity => 
    activity.type === 'exercise' && 
    new Date(activity.date).toDateString() === new Date().toDateString()
  );

  const totalVolumeToday = todayExercises.reduce((sum, ex) => sum + (ex.totalVolume || 0), 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Dumbbell className="w-8 h-8 text-primary-600 mr-3" />
          Exercise Library
        </h1>
        <p className="text-gray-600">
          Track strength training and log your workout volume
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Exercise Categories */}
        <div className="lg:col-span-1">
          <div className="card p-4 mb-6">
            <h3 className="font-semibold mb-4">Categories</h3>
            <div className="space-y-2">
              {exerciseCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-all duration-200 ${
                    activeCategory === category.id
                      ? 'bg-primary-100 text-primary-800 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-lg">{category.icon}</span>
                  <span className="text-sm">{category.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Today's Stats */}
          <div className="card p-4">
            <h3 className="font-semibold mb-4 flex items-center">
              <BarChart3 className="w-4 h-4 text-primary-600 mr-2" />
              Today's Stats
            </h3>
            
            <div className="space-y-3">
              <div className="text-center p-3 bg-primary-50 rounded-lg">
                <div className="text-lg font-bold text-primary-600">
                  {todayExercises.length}
                </div>
                <div className="text-xs text-primary-700">exercises</div>
              </div>
              
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-lg font-bold text-orange-600">
                  {totalVolumeToday.toLocaleString()}
                </div>
                <div className="text-xs text-orange-700">total volume (kg)</div>
              </div>
              
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">
                  {todayExercises.reduce((sum, ex) => sum + (ex.duration || 0), 0)}
                </div>
                <div className="text-xs text-blue-700">minutes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Exercise Database */}
        <div className="lg:col-span-3">
          <div className="card p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold capitalize">
                {activeCategory} Exercises
              </h2>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Log Exercise
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exerciseDatabase[activeCategory]?.map((exercise, index) => (
                <div
                  key={index}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-primary-50 transition-colors cursor-pointer border border-gray-200 hover:border-primary-200"
                  onClick={() => quickAddExercise(exercise)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">{exercise.name}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(exercise.difficulty)}`}>
                      {exercise.difficulty}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Target:</strong> {exercise.muscle}
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    <strong>Equipment:</strong> {exercise.equipment}
                  </div>
                  
                  <div className="mt-3 text-center">
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Click to Log →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Exercises */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Exercises</h3>
            
            {todayExercises.length === 0 ? (
              <div className="text-center py-8">
                <Dumbbell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No exercises logged today</p>
                <p className="text-sm text-gray-400">Start by selecting an exercise above!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayExercises.map((exercise) => (
                  <div key={exercise.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">{exercise.name}</h4>
                      <p className="text-sm text-gray-500 capitalize">
                        {exercise.category} • {new Date(exercise.date).toLocaleTimeString()}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      {exercise.category === 'strength' ? (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {exercise.sets} × {exercise.reps} @ {exercise.weight}kg
                          </div>
                          <div className="text-xs text-orange-600">
                            Volume: {exercise.totalVolume}kg
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {exercise.duration} minutes
                          </div>
                          <div className="text-xs text-blue-600">
                            {exercise.calories} kcal
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Exercise Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Log Exercise</h3>
            
            <form onSubmit={handleAddExercise} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Exercise Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={exerciseForm.name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Push-ups"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={exerciseForm.category}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  {exerciseCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {exerciseForm.category === 'strength' ? (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sets
                    </label>
                    <input
                      type="number"
                      name="sets"
                      value={exerciseForm.sets}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="3"
                      min="1"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reps
                    </label>
                    <input
                      type="number"
                      name="reps"
                      value={exerciseForm.reps}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="10"
                      min="1"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={exerciseForm.weight}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="20"
                      min="0"
                      step="0.5"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    value={exerciseForm.duration}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="30"
                    min="1"
                  />
                </div>
              )}

              {/* Volume Preview for Strength */}
              {exerciseForm.category === 'strength' && exerciseForm.sets && exerciseForm.reps && exerciseForm.weight && (
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-sm font-medium text-orange-800">
                    Total Volume: {parseInt(exerciseForm.sets) * parseInt(exerciseForm.reps) * parseFloat(exerciseForm.weight)} kg
                  </div>
                  <div className="text-xs text-orange-600">
                    Sets × Reps × Weight
                  </div>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Log Exercise
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExerciseLibrary;