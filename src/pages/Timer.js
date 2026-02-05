import React, { useState, useEffect, useRef } from 'react';
import { Timer as TimerIcon, Play, Pause, Square, RotateCcw, Volume2 } from 'lucide-react';

const Timer = () => {
  const [time, setTime] = useState({ minutes: 0, seconds: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('stopwatch'); // 'stopwatch' or 'hiit'
  const [hiitSettings, setHiitSettings] = useState({
    workTime: 30,
    restTime: 10,
    rounds: 8,
    currentRound: 1,
    isWorkPhase: true
  });
  const [hiitTimeLeft, setHiitTimeLeft] = useState(30);
  
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  // Stopwatch functionality
  useEffect(() => {
    if (isRunning && mode === 'stopwatch') {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => {
          const newSeconds = prevTime.seconds + 1;
          if (newSeconds >= 60) {
            return {
              minutes: prevTime.minutes + 1,
              seconds: 0
            };
          }
          return {
            ...prevTime,
            seconds: newSeconds
          };
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, mode]);

  // HIIT functionality
  useEffect(() => {
    if (isRunning && mode === 'hiit') {
      intervalRef.current = setInterval(() => {
        setHiitTimeLeft(prevTime => {
          if (prevTime <= 1) {
            // Phase transition
            setHiitSettings(prev => {
              const newIsWorkPhase = !prev.isWorkPhase;
              let newRound = prev.currentRound;
              
              if (!prev.isWorkPhase) {
                // Just finished rest, moving to next round
                newRound = prev.currentRound + 1;
              }
              
              // Check if workout is complete
              if (newRound > prev.rounds && !newIsWorkPhase) {
                setIsRunning(false);
                speakText('Workout complete! Great job!');
                return prev;
              }
              
              // Announce phase
              if (newIsWorkPhase) {
                speakText(`Round ${newRound}. Work!`);
              } else {
                speakText('Rest');
              }
              
              return {
                ...prev,
                isWorkPhase: newIsWorkPhase,
                currentRound: newRound
              };
            });
            
            // Set new time based on phase
            return hiitSettings.isWorkPhase ? hiitSettings.restTime : hiitSettings.workTime;
          }
          
          // Countdown warnings
          if (prevTime <= 3 && prevTime > 0) {
            speakText(prevTime.toString());
          }
          
          return prevTime - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, mode, hiitSettings.workTime, hiitSettings.restTime, hiitSettings.isWorkPhase]);

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  const handleStart = () => {
    setIsRunning(true);
    if (mode === 'hiit' && hiitSettings.currentRound === 1 && hiitTimeLeft === hiitSettings.workTime) {
      speakText('HIIT workout started. Round 1. Work!');
    } else if (mode === 'stopwatch') {
      speakText('Timer started');
    }
  };

  const handlePause = () => {
    setIsRunning(false);
    speakText('Timer paused');
  };

  const handleReset = () => {
    setIsRunning(false);
    if (mode === 'stopwatch') {
      setTime({ minutes: 0, seconds: 0 });
    } else {
      setHiitTimeLeft(hiitSettings.workTime);
      setHiitSettings(prev => ({
        ...prev,
        currentRound: 1,
        isWorkPhase: true
      }));
    }
    speakText('Timer reset');
  };

  const formatTime = (minutes, seconds) => {
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatHiitTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const hiitPresets = [
    { name: 'Beginner HIIT', work: 30, rest: 30, rounds: 6 },
    { name: 'Standard HIIT', work: 30, rest: 10, rounds: 8 },
    { name: 'Intense HIIT', work: 45, rest: 15, rounds: 8 },
    { name: 'Advanced HIIT', work: 60, rest: 20, rounds: 10 },
    { name: 'Tabata', work: 20, rest: 10, rounds: 8 }
  ];

  const applyPreset = (preset) => {
    setHiitSettings({
      workTime: preset.work,
      restTime: preset.rest,
      rounds: preset.rounds,
      currentRound: 1,
      isWorkPhase: true
    });
    setHiitTimeLeft(preset.work);
    setIsRunning(false);
  };

  const updateHiitSettings = (field, value) => {
    setHiitSettings(prev => ({
      ...prev,
      [field]: parseInt(value)
    }));
    
    if (field === 'workTime' && hiitSettings.isWorkPhase) {
      setHiitTimeLeft(parseInt(value));
    } else if (field === 'restTime' && !hiitSettings.isWorkPhase) {
      setHiitTimeLeft(parseInt(value));
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <TimerIcon className="w-8 h-8 text-primary-600 mr-3" />
          Performance Timer
        </h1>
        <p className="text-gray-600">
          Precision timing for workouts with HIIT interval presets
        </p>
      </div>

      {/* Mode Selection */}
      <div className="mb-8">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg max-w-md mx-auto">
          <button
            onClick={() => {
              setMode('stopwatch');
              setIsRunning(false);
              setTime({ minutes: 0, seconds: 0 });
            }}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
              mode === 'stopwatch'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Stopwatch
          </button>
          <button
            onClick={() => {
              setMode('hiit');
              setIsRunning(false);
              setHiitTimeLeft(hiitSettings.workTime);
            }}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
              mode === 'hiit'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            HIIT Timer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer Display */}
        <div className="lg:col-span-2">
          <div className="card p-8">
            <div className="text-center">
              {/* Timer Display */}
              <div className="mb-8">
                <div className="text-8xl font-mono font-bold text-primary-600 mb-4">
                  {mode === 'stopwatch' 
                    ? formatTime(time.minutes, time.seconds)
                    : formatHiitTime(hiitTimeLeft)
                  }
                </div>
                
                {mode === 'hiit' && (
                  <div className="space-y-2">
                    <div className={`text-2xl font-bold ${
                      hiitSettings.isWorkPhase ? 'text-red-600' : 'text-blue-600'
                    }`}>
                      {hiitSettings.isWorkPhase ? '🔥 WORK' : '😌 REST'}
                    </div>
                    <div className="text-lg text-gray-600">
                      Round {hiitSettings.currentRound} of {hiitSettings.rounds}
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full max-w-md mx-auto mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all duration-1000 ${
                            hiitSettings.isWorkPhase 
                              ? 'bg-gradient-to-r from-red-400 to-red-600' 
                              : 'bg-gradient-to-r from-blue-400 to-blue-600'
                          }`}
                          style={{ 
                            width: `${((hiitSettings.isWorkPhase ? hiitSettings.workTime : hiitSettings.restTime) - hiitTimeLeft) / 
                              (hiitSettings.isWorkPhase ? hiitSettings.workTime : hiitSettings.restTime) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex justify-center space-x-4">
                {!isRunning ? (
                  <button
                    onClick={handleStart}
                    className="btn-primary text-lg py-4 px-8 flex items-center"
                  >
                    <Play className="w-6 h-6 mr-2" />
                    Start
                  </button>
                ) : (
                  <button
                    onClick={handlePause}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-4 px-8 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 text-lg flex items-center"
                  >
                    <Pause className="w-6 h-6 mr-2" />
                    Pause
                  </button>
                )}
                
                <button
                  onClick={handleReset}
                  className="btn-secondary text-lg py-4 px-8 flex items-center"
                >
                  <RotateCcw className="w-6 h-6 mr-2" />
                  Reset
                </button>
              </div>

              {/* Audio Indicator */}
              <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
                <Volume2 className="w-4 h-4 mr-2" />
                Audio cues enabled
              </div>
            </div>
          </div>
        </div>

        {/* Settings and Presets */}
        <div className="space-y-6">
          {mode === 'hiit' && (
            <>
              {/* HIIT Settings */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4">HIIT Settings</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Work Time (seconds)
                    </label>
                    <input
                      type="number"
                      value={hiitSettings.workTime}
                      onChange={(e) => updateHiitSettings('workTime', e.target.value)}
                      className="input-field"
                      min="5"
                      max="300"
                      disabled={isRunning}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rest Time (seconds)
                    </label>
                    <input
                      type="number"
                      value={hiitSettings.restTime}
                      onChange={(e) => updateHiitSettings('restTime', e.target.value)}
                      className="input-field"
                      min="5"
                      max="300"
                      disabled={isRunning}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total Rounds
                    </label>
                    <input
                      type="number"
                      value={hiitSettings.rounds}
                      onChange={(e) => updateHiitSettings('rounds', e.target.value)}
                      className="input-field"
                      min="1"
                      max="50"
                      disabled={isRunning}
                    />
                  </div>
                </div>
              </div>

              {/* HIIT Presets */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Presets</h3>
                
                <div className="space-y-2">
                  {hiitPresets.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => applyPreset(preset)}
                      className="w-full p-3 text-left bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors border border-gray-200 hover:border-primary-200"
                      disabled={isRunning}
                    >
                      <div className="font-medium text-gray-900">{preset.name}</div>
                      <div className="text-sm text-gray-500">
                        {preset.work}s work / {preset.rest}s rest × {preset.rounds} rounds
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Timer Tips */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Timer Tips</h3>
            
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="font-medium text-blue-800 mb-1">🔊 Audio Cues</div>
                <div className="text-blue-700">Listen for voice announcements during HIIT</div>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="font-medium text-green-800 mb-1">⏱️ Precision Timing</div>
                <div className="text-green-700">Accurate to the second for optimal workouts</div>
              </div>
              
              <div className="p-3 bg-yellow-50 rounded-lg">
                <div className="font-medium text-yellow-800 mb-1">🎯 Stay Focused</div>
                <div className="text-yellow-700">Use visual and audio cues to maintain intensity</div>
              </div>
              
              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="font-medium text-purple-800 mb-1">📱 Keep Screen On</div>
                <div className="text-purple-700">Prevent screen timeout during workouts</div>
              </div>
            </div>
          </div>

          {/* Workout Benefits */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">HIIT Benefits</h3>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                <span>Burns calories efficiently</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                <span>Improves cardiovascular health</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                <span>Increases metabolic rate</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                <span>Time-efficient workouts</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                <span>Builds endurance quickly</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timer;