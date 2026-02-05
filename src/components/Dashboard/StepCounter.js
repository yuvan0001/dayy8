import React, { useState } from 'react';
import { Plus, Target, TrendingUp } from 'lucide-react';
import { useHealth } from '../../contexts/HealthContext';

const StepCounter = () => {
  const { state, actions, computed } = useHealth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [stepsToAdd, setStepsToAdd] = useState('');

  const handleAddSteps = () => {
    const steps = parseInt(stepsToAdd);
    if (steps && steps > 0) {
      actions.addSteps(steps);
      setStepsToAdd('');
      setShowAddModal(false);
    }
  };

  const progressPercentage = computed.stepProgress();
  const isGoalReached = state.steps.today >= state.user.stepGoal;

  return (
    <>
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Target className="w-5 h-5 text-primary-600 mr-2" />
            Steps Today
          </h3>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary text-sm py-1 px-3"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </button>
        </div>

        {/* Step Display */}
        <div className="text-center mb-6">
          <div className="relative">
            <div className={`text-4xl font-bold mb-2 ${
              isGoalReached ? 'text-primary-600' : 'text-gray-900'
            }`}>
              {state.steps.today.toLocaleString()}
            </div>
            <div className="text-gray-500 text-sm">
              / {state.user.stepGoal.toLocaleString()} steps
            </div>
            {isGoalReached && (
              <div className="absolute -top-2 -right-2">
                <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center animate-bounce">
                  <TrendingUp className="w-3 h-3 text-white" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ease-out ${
                isGoalReached 
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600' 
                  : 'bg-gradient-to-r from-primary-400 to-primary-500'
              }`}
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center">
          {isGoalReached ? (
            <div className="text-primary-600 font-medium">
              🎉 Goal achieved! Great job!
            </div>
          ) : (
            <div className="text-gray-600">
              {(state.user.stepGoal - state.steps.today).toLocaleString()} steps to go
            </div>
          )}
        </div>
      </div>

      {/* Add Steps Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Add Steps</h3>
            <input
              type="number"
              value={stepsToAdd}
              onChange={(e) => setStepsToAdd(e.target.value)}
              placeholder="Enter steps"
              className="input-field mb-4"
              autoFocus
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSteps}
                className="btn-primary flex-1"
                disabled={!stepsToAdd || parseInt(stepsToAdd) <= 0}
              >
                Add Steps
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StepCounter;