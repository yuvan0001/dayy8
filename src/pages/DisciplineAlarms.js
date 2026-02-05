import React, { useState, useEffect } from 'react';
import { Bell, Plus, Clock, Target, Volume2, Trash2, Edit } from 'lucide-react';
import { useHealth } from '../contexts/HealthContext';

const DisciplineAlarms = () => {
  const { state } = useHealth();
  const [alarms, setAlarms] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState(null);
  const [alarmForm, setAlarmForm] = useState({
    title: '',
    message: '',
    time: '',
    days: [],
    type: 'reminder',
    enabled: true
  });

  const alarmTypes = [
    { value: 'reminder', label: 'General Reminder', icon: '⏰' },
    { value: 'water', label: 'Drink Water', icon: '💧' },
    { value: 'exercise', label: 'Time to Exercise', icon: '🏃‍♂️' },
    { value: 'meal', label: 'Meal Time', icon: '🍽️' },
    { value: 'bedtime', label: 'Bedtime', icon: '😴' },
    { value: 'wakeup', label: 'Wake Up', icon: '☀️' }
  ];

  const daysOfWeek = [
    { value: 'monday', label: 'Mon' },
    { value: 'tuesday', label: 'Tue' },
    { value: 'wednesday', label: 'Wed' },
    { value: 'thursday', label: 'Thu' },
    { value: 'friday', label: 'Fri' },
    { value: 'saturday', label: 'Sat' },
    { value: 'sunday', label: 'Sun' }
  ];

  const presetAlarms = [
    {
      title: 'Morning Water',
      message: 'Start your day with a glass of water! 💧',
      time: '07:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      type: 'water'
    },
    {
      title: 'Hourly Steps',
      message: 'Time to take a walk and get some steps! 🚶‍♂️',
      time: '10:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      type: 'exercise'
    },
    {
      title: 'Lunch Break',
      message: 'Time for a healthy lunch! 🥗',
      time: '12:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      type: 'meal'
    },
    {
      title: 'Afternoon Hydration',
      message: 'Don\'t forget to drink water! Stay hydrated! 💧',
      time: '15:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      type: 'water'
    },
    {
      title: 'Evening Workout',
      message: 'Time for your evening workout! Let\'s get moving! 💪',
      time: '18:00',
      days: ['monday', 'wednesday', 'friday'],
      type: 'exercise'
    },
    {
      title: 'Bedtime Reminder',
      message: 'Time to wind down and prepare for sleep 😴',
      time: '22:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      type: 'bedtime'
    }
  ];

  // Load alarms from localStorage
  useEffect(() => {
    const savedAlarms = localStorage.getItem('disciplineAlarms');
    if (savedAlarms) {
      setAlarms(JSON.parse(savedAlarms));
    }
  }, []);

  // Save alarms to localStorage
  useEffect(() => {
    localStorage.setItem('disciplineAlarms', JSON.stringify(alarms));
  }, [alarms]);

  // Check for alarms every minute
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

      alarms.forEach(alarm => {
        if (alarm.enabled && 
            alarm.time === currentTime && 
            alarm.days.includes(currentDay)) {
          
          // Show browser notification
          if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(alarm.title, {
              body: alarm.message,
              icon: getAlarmIcon(alarm.type),
              badge: getAlarmIcon(alarm.type)
            });

            // Auto-close after 5 seconds
            setTimeout(() => notification.close(), 5000);
          }

          // Play sound (if supported)
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(alarm.message);
            utterance.rate = 1;
            utterance.pitch = 1;
            speechSynthesis.speak(utterance);
          }
        }
      });
    };

    const interval = setInterval(checkAlarms, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [alarms]);

  const getAlarmIcon = (type) => {
    const alarmType = alarmTypes.find(t => t.value === type);
    return alarmType ? alarmType.icon : '⏰';
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAlarmForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDayToggle = (day) => {
    setAlarmForm(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!alarmForm.title || !alarmForm.time || alarmForm.days.length === 0) {
      alert('Please fill in all required fields');
      return;
    }

    const alarm = {
      id: editingAlarm ? editingAlarm.id : Date.now(),
      ...alarmForm
    };

    if (editingAlarm) {
      setAlarms(prev => prev.map(a => a.id === editingAlarm.id ? alarm : a));
    } else {
      setAlarms(prev => [...prev, alarm]);
    }

    resetForm();
    setShowAddModal(false);
    setEditingAlarm(null);
  };

  const resetForm = () => {
    setAlarmForm({
      title: '',
      message: '',
      time: '',
      days: [],
      type: 'reminder',
      enabled: true
    });
  };

  const handleEdit = (alarm) => {
    setAlarmForm(alarm);
    setEditingAlarm(alarm);
    setShowAddModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this alarm?')) {
      setAlarms(prev => prev.filter(a => a.id !== id));
    }
  };

  const toggleAlarm = (id) => {
    setAlarms(prev => prev.map(a => 
      a.id === id ? { ...a, enabled: !a.enabled } : a
    ));
  };

  const addPresetAlarm = (preset) => {
    const alarm = {
      id: Date.now(),
      ...preset,
      enabled: true
    };
    setAlarms(prev => [...prev, alarm]);
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          alert('Notifications enabled! You\'ll receive alarm notifications.');
        } else {
          alert('Notifications denied. Alarms will only use audio cues.');
        }
      });
    }
  };

  const testNotification = () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Test Notification', {
        body: 'This is a test notification from MY STEP Tracker! 🎉',
        icon: '⏰'
      });
    } else {
      alert('Please enable notifications first');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Bell className="w-8 h-8 text-primary-600 mr-3" />
          Discipline Alarms
        </h1>
        <p className="text-gray-600">
          Set up habit reinforcement reminders and notifications
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alarm Controls */}
        <div className="lg:col-span-1 space-y-6">
          {/* Notification Settings */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Volume2 className="w-5 h-5 text-primary-600 mr-2" />
              Notification Settings
            </h3>
            
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm font-medium text-blue-800 mb-2">
                  Browser Notifications
                </div>
                <div className="text-xs text-blue-600 mb-3">
                  Status: {Notification?.permission || 'Not supported'}
                </div>
                {Notification?.permission !== 'granted' && (
                  <button
                    onClick={requestNotificationPermission}
                    className="btn-primary text-sm py-1 px-3"
                  >
                    Enable Notifications
                  </button>
                )}
                {Notification?.permission === 'granted' && (
                  <button
                    onClick={testNotification}
                    className="btn-secondary text-sm py-1 px-3"
                  >
                    Test Notification
                  </button>
                )}
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-sm font-medium text-green-800 mb-2">
                  Audio Cues
                </div>
                <div className="text-xs text-green-600">
                  Voice announcements using Web Speech API
                </div>
              </div>
            </div>
          </div>

          {/* Quick Add Presets */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Add Presets</h3>
            
            <div className="space-y-2">
              {presetAlarms.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => addPresetAlarm(preset)}
                  className="w-full p-3 text-left bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors border border-gray-200 hover:border-primary-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 flex items-center">
                        <span className="mr-2">{getAlarmIcon(preset.type)}</span>
                        {preset.title}
                      </div>
                      <div className="text-sm text-gray-500">{preset.time}</div>
                    </div>
                    <Plus className="w-4 h-4 text-primary-600" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alarm List */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Your Alarms</h2>
              <button
                onClick={() => {
                  resetForm();
                  setShowAddModal(true);
                }}
                className="btn-primary flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Alarm
              </button>
            </div>

            {alarms.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No alarms set up yet</p>
                <p className="text-sm text-gray-400">Add some presets or create a custom alarm!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {alarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      alarm.enabled
                        ? 'bg-white border-primary-200 shadow-sm'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className="text-lg mr-2">{getAlarmIcon(alarm.type)}</span>
                          <h4 className={`font-medium ${alarm.enabled ? 'text-gray-900' : 'text-gray-500'}`}>
                            {alarm.title}
                          </h4>
                          <span className={`ml-2 text-lg font-mono ${alarm.enabled ? 'text-primary-600' : 'text-gray-400'}`}>
                            {alarm.time}
                          </span>
                        </div>
                        
                        <p className={`text-sm mb-2 ${alarm.enabled ? 'text-gray-600' : 'text-gray-400'}`}>
                          {alarm.message}
                        </p>
                        
                        <div className="flex flex-wrap gap-1">
                          {alarm.days.map(day => (
                            <span
                              key={day}
                              className={`text-xs px-2 py-1 rounded-full ${
                                alarm.enabled
                                  ? 'bg-primary-100 text-primary-800'
                                  : 'bg-gray-200 text-gray-500'
                              }`}
                            >
                              {daysOfWeek.find(d => d.value === day)?.label}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => toggleAlarm(alarm.id)}
                          className={`w-12 h-6 rounded-full transition-colors ${
                            alarm.enabled ? 'bg-primary-500' : 'bg-gray-300'
                          }`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                            alarm.enabled ? 'translate-x-6' : 'translate-x-0.5'
                          }`} />
                        </button>
                        
                        <button
                          onClick={() => handleEdit(alarm)}
                          className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDelete(alarm.id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Alarm Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingAlarm ? 'Edit Alarm' : 'Add Custom Alarm'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alarm Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={alarmForm.title}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Morning Water Reminder"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  name="message"
                  value={alarmForm.message}
                  onChange={handleInputChange}
                  className="input-field"
                  rows="3"
                  placeholder="e.g., Time to drink a glass of water!"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time *
                </label>
                <input
                  type="time"
                  name="time"
                  value={alarmForm.time}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alarm Type
                </label>
                <select
                  name="type"
                  value={alarmForm.type}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  {alarmTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Days of Week *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {daysOfWeek.map(day => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => handleDayToggle(day.value)}
                      className={`p-2 text-sm rounded-lg border-2 transition-colors ${
                        alarmForm.days.includes(day.value)
                          ? 'bg-primary-100 border-primary-500 text-primary-800'
                          : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="enabled"
                  checked={alarmForm.enabled}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <label className="ml-2 text-sm text-gray-700">
                  Enable this alarm
                </label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingAlarm(null);
                    resetForm();
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  {editingAlarm ? 'Update Alarm' : 'Add Alarm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisciplineAlarms;