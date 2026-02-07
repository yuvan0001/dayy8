import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// Initial state
const initialState = {
  user: {
    id: null,
    email: '',
    weight: 70,
    height: 175,
    age: 25,
    gender: 'male',
    stepGoal: 10000,
    waterGoal: 2000,
    isAuthenticated: false
  },
  steps: {
    today: 0,
    history: []
  },
  activities: [],
  foods: [],
  water: {
    today: 0,
    history: []
  },
  settings: {
    theme: 'light',
    notifications: true,
    units: 'metric'
  },
  filters: {
    dateRange: 'today',
    activityType: 'all',
    sortBy: 'date'
  }
};

// Action types
const actionTypes = {
  // Auth
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  
  // Steps
  ADD_STEPS: 'ADD_STEPS',
  SET_STEP_GOAL: 'SET_STEP_GOAL',
  
  // Activities
  ADD_ACTIVITY: 'ADD_ACTIVITY',
  DELETE_ACTIVITY: 'DELETE_ACTIVITY',
  UPDATE_ACTIVITY: 'UPDATE_ACTIVITY',
  
  // Food
  ADD_FOOD: 'ADD_FOOD',
  DELETE_FOOD: 'DELETE_FOOD',
  UPDATE_FOOD: 'UPDATE_FOOD',
  
  // Water
  ADD_WATER: 'ADD_WATER',
  RESET_WATER: 'RESET_WATER',
  SET_WATER_GOAL: 'SET_WATER_GOAL',
  
  // Settings
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  SET_THEME: 'SET_THEME',
  
  // Filters
  SET_FILTERS: 'SET_FILTERS',
  
  // Data
  LOAD_DATA: 'LOAD_DATA',
  RESET_DATA: 'RESET_DATA'
};

// Reducer function
function healthReducer(state, action) {
  switch (action.type) {
    case actionTypes.LOGIN:
      return {
        ...state,
        user: {
          ...state.user,
          ...action.payload,
          isAuthenticated: true
        }
      };
      
    case actionTypes.LOGOUT:
      return {
        ...state,
        user: {
          ...initialState.user,
          isAuthenticated: false
        }
      };
      
    case actionTypes.UPDATE_PROFILE:
      return {
        ...state,
        user: {
          ...state.user,
          ...action.payload
        }
      };
      
    case actionTypes.ADD_STEPS:
      const newSteps = state.steps.today + action.payload;
      return {
        ...state,
        steps: {
          ...state.steps,
          today: newSteps,
          history: [
            ...state.steps.history.filter(h => h.date !== getTodayString()),
            { date: getTodayString(), steps: newSteps }
          ]
        }
      };
      
    case actionTypes.SET_STEP_GOAL:
      return {
        ...state,
        user: {
          ...state.user,
          stepGoal: action.payload
        }
      };
      
    case actionTypes.ADD_ACTIVITY:
      return {
        ...state,
        activities: [
          ...state.activities,
          {
            id: Date.now(),
            ...action.payload,
            date: new Date().toISOString(),
            calories: calculateCaloriesBurned(action.payload, state.user)
          }
        ]
      };
      
    case actionTypes.DELETE_ACTIVITY:
      return {
        ...state,
        activities: state.activities.filter(activity => activity.id !== action.payload)
      };
      
    case actionTypes.ADD_FOOD:
      return {
        ...state,
        foods: [
          ...state.foods,
          {
            id: Date.now(),
            ...action.payload,
            date: new Date().toISOString()
          }
        ]
      };
      
    case actionTypes.DELETE_FOOD:
      return {
        ...state,
        foods: state.foods.filter(food => food.id !== action.payload)
      };
      
    case actionTypes.ADD_WATER:
      const newWaterAmount = state.water.today + action.payload;
      return {
        ...state,
        water: {
          ...state.water,
          today: newWaterAmount,
          history: [
            ...state.water.history.filter(h => h.date !== getTodayString()),
            { date: getTodayString(), amount: newWaterAmount }
          ]
        }
      };
      
    case actionTypes.RESET_WATER:
      return {
        ...state,
        water: {
          ...state.water,
          today: 0
        }
      };
      
    case actionTypes.SET_WATER_GOAL:
      return {
        ...state,
        user: {
          ...state.user,
          waterGoal: action.payload
        }
      };
      
    case actionTypes.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload
        }
      };
      
    case actionTypes.SET_THEME:
      return {
        ...state,
        settings: {
          ...state.settings,
          theme: action.payload
        }
      };
      
    case actionTypes.SET_FILTERS:
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload
        }
      };
      
    case actionTypes.LOAD_DATA:
      return {
        ...state,
        ...action.payload
      };
      
    case actionTypes.RESET_DATA:
      return initialState;
      
    default:
      return state;
  }
}

// Helper functions
function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function calculateCaloriesBurned(activity, user) {
  const { type, duration, distance } = activity;
  const { weight } = user;
  
  let met = 3.5; // Default MET value
  
  switch (type) {
    case 'walk':
      met = 3.5;
      break;
    case 'run':
      const pace = duration / distance; // min/km
      met = pace < 6 ? 11.5 : pace < 7 ? 9.8 : 8.3;
      break;
    case 'ride':
      const speed = (distance / duration) * 60; // km/h
      met = speed > 25 ? 12 : speed > 20 ? 10 : 7.5;
      break;
    case 'strength':
      met = 6;
      break;
    default:
      met = 3.5;
  }
  
  return Math.round((met * weight * duration) / 60);
}

// Create context
const HealthContext = createContext();

// Provider component
export function HealthProvider({ children }) {
  const [state, dispatch] = useReducer(healthReducer, initialState);
  
  // Firebase Auth State Listener
  useEffect(() => {
    console.log('🔥 Firebase Auth Listener initialized');
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in
        console.log('✅ User authenticated:', user.email);
        try {
          // Load user profile from Firestore
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('📄 User profile loaded from Firestore');
            dispatch({
              type: actionTypes.LOGIN,
              payload: {
                id: user.uid,
                email: user.email,
                weight: userData.weight,
                height: userData.height,
                age: userData.age,
                gender: userData.gender,
                stepGoal: userData.stepGoal,
                waterGoal: userData.waterGoal
              }
            });
            
            // Load user data from Firestore
            const userDataRef = doc(db, 'userData', user.uid);
            const userDataDoc = await getDoc(userDataRef);
            
            if (userDataDoc.exists()) {
              const data = userDataDoc.data();
              console.log('📊 User data loaded from Firestore');
              dispatch({
                type: actionTypes.LOAD_DATA,
                payload: {
                  steps: data.steps || { today: 0, history: [] },
                  activities: data.activities || [],
                  foods: data.foods || [],
                  water: data.water || { today: 0, history: [] },
                  settings: data.settings || { theme: 'light', notifications: true, units: 'metric' }
                }
              });
            } else {
              console.warn('⚠️ User data document not found, using defaults');
            }
          } else {
            console.error('❌ User profile document not found in Firestore');
            // Still log them in with default values
            dispatch({
              type: actionTypes.LOGIN,
              payload: {
                id: user.uid,
                email: user.email,
                weight: 70,
                height: 175,
                age: 25,
                gender: 'male',
                stepGoal: 10000,
                waterGoal: 2000
              }
            });
          }
        } catch (error) {
          console.error('❌ Error loading user data:', error);
          // Still log them in with default values
          dispatch({
            type: actionTypes.LOGIN,
            payload: {
              id: user.uid,
              email: user.email,
              weight: 70,
              height: 175,
              age: 25,
              gender: 'male',
              stepGoal: 10000,
              waterGoal: 2000
            }
          });
        }
      } else {
        // User is signed out
        console.log('🚪 User signed out');
        dispatch({ type: actionTypes.LOGOUT });
      }
    });
    
    return () => unsubscribe();
  }, []);
  
  // Sync data to Firestore whenever state changes (debounced)
  useEffect(() => {
    if (!state.user.isAuthenticated || !state.user.id) return;
    
    const syncToFirestore = async () => {
      try {
        const userDataRef = doc(db, 'userData', state.user.id);
        await updateDoc(userDataRef, {
          steps: state.steps,
          activities: state.activities,
          foods: state.foods,
          water: state.water,
          settings: state.settings,
          updatedAt: new Date().toISOString()
        });
      } catch (error) {
        console.error('Error syncing to Firestore:', error);
      }
    };
    
    // Debounce the sync to avoid too many writes
    const timeoutId = setTimeout(syncToFirestore, 1000);
    return () => clearTimeout(timeoutId);
  }, [state.steps, state.activities, state.foods, state.water, state.settings, state.user.isAuthenticated, state.user.id]);
  
  // Action creators
  const actions = {
    // Auth actions
    login: (userData) => dispatch({ type: actionTypes.LOGIN, payload: userData }),
    logout: () => dispatch({ type: actionTypes.LOGOUT }),
    updateProfile: (profileData) => dispatch({ type: actionTypes.UPDATE_PROFILE, payload: profileData }),
    
    // Step actions
    addSteps: (steps) => dispatch({ type: actionTypes.ADD_STEPS, payload: steps }),
    setStepGoal: (goal) => dispatch({ type: actionTypes.SET_STEP_GOAL, payload: goal }),
    
    // Activity actions
    addActivity: (activity) => dispatch({ type: actionTypes.ADD_ACTIVITY, payload: activity }),
    deleteActivity: (id) => dispatch({ type: actionTypes.DELETE_ACTIVITY, payload: id }),
    
    // Food actions
    addFood: (food) => dispatch({ type: actionTypes.ADD_FOOD, payload: food }),
    deleteFood: (id) => dispatch({ type: actionTypes.DELETE_FOOD, payload: id }),
    
    // Water actions
    addWater: (amount) => dispatch({ type: actionTypes.ADD_WATER, payload: amount }),
    resetWater: () => dispatch({ type: actionTypes.RESET_WATER }),
    setWaterGoal: (goal) => dispatch({ type: actionTypes.SET_WATER_GOAL, payload: goal }),
    
    // Settings actions
    updateSettings: (settings) => dispatch({ type: actionTypes.UPDATE_SETTINGS, payload: settings }),
    setTheme: (theme) => dispatch({ type: actionTypes.SET_THEME, payload: theme }),
    
    // Filter actions
    setFilters: (filters) => dispatch({ type: actionTypes.SET_FILTERS, payload: filters }),
    
    // Data actions
    resetData: () => dispatch({ type: actionTypes.RESET_DATA })
  };
  
  // Computed values
  const computed = {
    // BMR calculation using Mifflin-St Jeor equation
    bmr: () => {
      const { weight, height, age, gender } = state.user;
      const s = gender === 'male' ? 5 : -161;
      return Math.round((10 * weight) + (6.25 * height) - (5 * age) + s);
    },
    
    // Today's activities
    todayActivities: () => {
      const today = getTodayString();
      return state.activities.filter(activity => 
        activity.date.startsWith(today)
      );
    },
    
    // Today's foods
    todayFoods: () => {
      const today = getTodayString();
      return state.foods.filter(food => 
        food.date.startsWith(today)
      );
    },
    
    // Total calories consumed today
    todayCaloriesConsumed: () => {
      return computed.todayFoods().reduce((total, food) => total + food.calories, 0);
    },
    
    // Total calories burned today
    todayCaloriesBurned: () => {
      return computed.todayActivities().reduce((total, activity) => total + activity.calories, 0);
    },
    
    // Net calories (consumed - burned)
    netCalories: () => {
      return computed.todayCaloriesConsumed() - computed.todayCaloriesBurned();
    },
    
    // Today's macros
    todayMacros: () => {
      const foods = computed.todayFoods();
      return {
        protein: foods.reduce((total, food) => total + (food.protein || 0), 0),
        carbs: foods.reduce((total, food) => total + (food.carbs || 0), 0),
        fats: foods.reduce((total, food) => total + (food.fats || 0), 0),
        calories: foods.reduce((total, food) => total + food.calories, 0)
      };
    },
    
    // Step progress percentage
    stepProgress: () => {
      return Math.min((state.steps.today / state.user.stepGoal) * 100, 100);
    },
    
    // Water progress percentage
    waterProgress: () => {
      return Math.min((state.water.today / state.user.waterGoal) * 100, 100);
    },
    
    // Weekly activity summary
    weeklyActivitySummary: () => {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      const weekActivities = state.activities.filter(activity => 
        new Date(activity.date) >= oneWeekAgo
      );
      
      return {
        walk: weekActivities.filter(a => a.type === 'walk').reduce((sum, a) => sum + a.distance, 0),
        run: weekActivities.filter(a => a.type === 'run').reduce((sum, a) => sum + a.distance, 0),
        ride: weekActivities.filter(a => a.type === 'ride').reduce((sum, a) => sum + a.distance, 0),
        totalCalories: weekActivities.reduce((sum, a) => sum + a.calories, 0)
      };
    }
  };
  
  const value = {
    state,
    actions,
    computed
  };
  
  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  );
}

// Custom hook to use the context
export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
}