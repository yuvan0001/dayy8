// MY STEP Tracker - JavaScript Logic
class StepTracker {
    constructor() {
        this.data = {
            steps: 0,
            stepGoal: 10000,
            activities: [],
            foods: [],
            waterIntake: 0,
            waterGoal: 2000,
            user: {
                weight: 70,
                height: 175,
                age: 25,
                gender: 'male'
            },
            dailyMacros: {
                protein: 0,
                carbs: 0,
                fats: 0,
                calories: 0
            }
        };
        
        this.currentActivity = 'walk';
        this.timer = {
            seconds: 0,
            minutes: 0,
            isRunning: false,
            interval: null
        };
        
        this.loadData();
        this.initializeEventListeners();
        this.updateDashboard();
        this.generateWeeklyHeatmap();
    }

    // Data Management
    loadData() {
        const savedData = localStorage.getItem('stepTrackerData');
        if (savedData) {
            this.data = { ...this.data, ...JSON.parse(savedData) };
        }
    }

    saveData() {
        localStorage.setItem('stepTrackerData', JSON.stringify(this.data));
    }

    // Navigation
    initializeEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page;
                this.showPage(page);
            });
        });

        // Dashboard
        document.getElementById('addStepsBtn').addEventListener('click', () => {
            this.showAddStepsModal();
        });

        document.getElementById('confirmStepsBtn').addEventListener('click', () => {
            this.addSteps();
        });

        // Activity
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchActivityTab(e.target.dataset.activity);
            });
        });

        document.getElementById('logActivityBtn').addEventListener('click', () => {
            this.logActivity();
        });

        // Food
        document.getElementById('logFoodBtn').addEventListener('click', () => {
            this.logFood();
        });

        // Hydration
        document.querySelectorAll('.water-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.addWater(parseInt(e.target.dataset.amount));
            });
        });

        document.getElementById('resetWaterBtn').addEventListener('click', () => {
            this.resetWater();
        });

        // Timer
        document.getElementById('startTimerBtn').addEventListener('click', () => {
            this.startTimer();
        });

        document.getElementById('pauseTimerBtn').addEventListener('click', () => {
            this.pauseTimer();
        });

        document.getElementById('resetTimerBtn').addEventListener('click', () => {
            this.resetTimer();
        });

        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const work = parseInt(e.target.dataset.work);
                const rest = parseInt(e.target.dataset.rest);
                this.startHIITTimer(work, rest);
            });
        });

        // Settings
        document.getElementById('saveSettingsBtn').addEventListener('click', () => {
            this.saveSettings();
        });

        // Modal
        document.querySelector('.close').addEventListener('click', () => {
            this.hideAddStepsModal();
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideAddStepsModal();
            }
        });

        // Load settings on page load
        this.loadSettings();
    }

    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        document.getElementById(pageId).classList.add('active');

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-page="${pageId}"]`).classList.add('active');

        // Update page-specific content
        if (pageId === 'dashboard') {
            this.updateDashboard();
        } else if (pageId === 'activity') {
            this.updateActivityHistory();
        } else if (pageId === 'food') {
            this.updateMacroSummary();
        } else if (pageId === 'settings') {
            this.loadSettings();
        }
    }

    // Step Counter
    showAddStepsModal() {
        document.getElementById('addStepsModal').style.display = 'block';
        document.getElementById('stepsInput').focus();
    }

    hideAddStepsModal() {
        document.getElementById('addStepsModal').style.display = 'none';
        document.getElementById('stepsInput').value = '';
    }

    addSteps() {
        const stepsInput = document.getElementById('stepsInput');
        const steps = parseInt(stepsInput.value);
        
        if (steps && steps > 0) {
            this.data.steps += steps;
            this.updateDashboard();
            this.saveData();
            this.hideAddStepsModal();
            this.showNotification(`Added ${steps} steps!`);
        }
    }

    // Dashboard Updates
    updateDashboard() {
        // Update step counter
        document.getElementById('stepCount').textContent = this.data.steps.toLocaleString();
        const stepProgress = Math.min((this.data.steps / this.data.stepGoal) * 100, 100);
        document.getElementById('stepProgress').style.width = `${stepProgress}%`;

        // Update calorie gauge
        const netCalories = this.calculateNetCalories();
        document.getElementById('netCalories').textContent = netCalories;
        document.getElementById('foodCalories').textContent = this.data.dailyMacros.calories;
        document.getElementById('activityCalories').textContent = this.calculateActivityCalories();
        
        // Update calorie gauge visual
        const caloriePercentage = Math.min(Math.abs(netCalories) / 2000 * 100, 100);
        const gaugeColor = netCalories >= 0 ? '#10b981' : '#ef4444';
        document.getElementById('calorieGauge').style.background = 
            `conic-gradient(${gaugeColor} ${caloriePercentage * 3.6}deg, #f3f4f6 ${caloriePercentage * 3.6}deg)`;

        // Update activity summary
        const todayActivities = this.getTodayActivities();
        document.getElementById('walkDistance').textContent = 
            todayActivities.filter(a => a.type === 'walk').reduce((sum, a) => sum + a.distance, 0).toFixed(1);
        document.getElementById('runDistance').textContent = 
            todayActivities.filter(a => a.type === 'run').reduce((sum, a) => sum + a.distance, 0).toFixed(1);
        document.getElementById('rideDistance').textContent = 
            todayActivities.filter(a => a.type === 'ride').reduce((sum, a) => sum + a.distance, 0).toFixed(1);
    }

    calculateNetCalories() {
        return this.data.dailyMacros.calories - this.calculateActivityCalories();
    }

    calculateActivityCalories() {
        const todayActivities = this.getTodayActivities();
        return todayActivities.reduce((total, activity) => {
            return total + this.calculateCaloriesBurned(activity.type, activity.duration, activity.distance);
        }, 0);
    }

    calculateCaloriesBurned(type, duration, distance) {
        const weight = this.data.user.weight;
        let met = 3.5; // Default MET value
        
        switch(type) {
            case 'walk':
                met = 3.5;
                break;
            case 'run':
                met = distance / duration * 60 > 8 ? 11.5 : 8.5; // Fast vs moderate running
                break;
            case 'ride':
                met = 7.5;
                break;
        }
        
        return Math.round((met * weight * duration) / 60);
    }

    getTodayActivities() {
        const today = new Date().toDateString();
        return this.data.activities.filter(activity => 
            new Date(activity.date).toDateString() === today
        );
    }

    // Activity Management
    switchActivityTab(activityType) {
        this.currentActivity = activityType;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-activity="${activityType}"]`).classList.add('active');
    }

    logActivity() {
        const duration = parseInt(document.getElementById('duration').value);
        const distance = parseFloat(document.getElementById('distance').value);
        
        if (!duration || !distance) {
            this.showNotification('Please enter both duration and distance');
            return;
        }

        const activity = {
            id: Date.now(),
            type: this.currentActivity,
            duration: duration,
            distance: distance,
            calories: this.calculateCaloriesBurned(this.currentActivity, duration, distance),
            date: new Date().toISOString(),
            pace: (duration / distance).toFixed(2)
        };

        this.data.activities.push(activity);
        this.saveData();
        this.updateDashboard();
        this.updateActivityHistory();
        
        // Clear form
        document.getElementById('duration').value = '';
        document.getElementById('distance').value = '';
        
        this.showNotification(`${this.currentActivity.charAt(0).toUpperCase() + this.currentActivity.slice(1)} logged successfully!`);
    }

    updateActivityHistory() {
        const activityList = document.getElementById('activityList');
        const recentActivities = this.data.activities.slice(-10).reverse();
        
        if (recentActivities.length === 0) {
            activityList.innerHTML = '<p style="text-align: center; color: #6b7280;">No activities logged yet</p>';
            return;
        }

        activityList.innerHTML = recentActivities.map(activity => `
            <div class="activity-item">
                <div class="activity-info">
                    <div class="activity-icon">
                        <i class="fas fa-${this.getActivityIcon(activity.type)}"></i>
                    </div>
                    <div class="activity-details">
                        <h4>${activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}</h4>
                        <p>${new Date(activity.date).toLocaleDateString()} • ${activity.duration} min • ${activity.distance} km</p>
                    </div>
                </div>
                <div class="activity-stats-item">
                    <div class="calories">${activity.calories} kcal</div>
                    <div>Pace: ${activity.pace} min/km</div>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(type) {
        const icons = {
            walk: 'walking',
            run: 'running',
            ride: 'bicycle'
        };
        return icons[type] || 'dumbbell';
    }

    // Food Management
    logFood() {
        const foodName = document.getElementById('foodName').value;
        const calories = parseInt(document.getElementById('calories').value);
        const protein = parseInt(document.getElementById('protein').value) || 0;
        const carbs = parseInt(document.getElementById('carbs').value) || 0;
        const fats = parseInt(document.getElementById('fats').value) || 0;
        
        if (!foodName || !calories) {
            this.showNotification('Please enter food name and calories');
            return;
        }

        const food = {
            id: Date.now(),
            name: foodName,
            calories: calories,
            protein: protein,
            carbs: carbs,
            fats: fats,
            date: new Date().toISOString()
        };

        this.data.foods.push(food);
        
        // Update daily macros
        this.data.dailyMacros.calories += calories;
        this.data.dailyMacros.protein += protein;
        this.data.dailyMacros.carbs += carbs;
        this.data.dailyMacros.fats += fats;
        
        this.saveData();
        this.updateMacroSummary();
        this.updateDashboard();
        
        // Clear form
        document.getElementById('foodName').value = '';
        document.getElementById('calories').value = '';
        document.getElementById('protein').value = '';
        document.getElementById('carbs').value = '';
        document.getElementById('fats').value = '';
        
        this.showNotification(`${foodName} logged successfully!`);
    }

    updateMacroSummary() {
        const proteinGoal = this.data.user.weight * 2; // 2g per kg body weight
        const carbsGoal = this.data.user.weight * 4; // 4g per kg body weight
        const fatsGoal = this.data.user.weight * 1; // 1g per kg body weight

        document.getElementById('totalProtein').textContent = `${this.data.dailyMacros.protein}g`;
        document.getElementById('totalCarbs').textContent = `${this.data.dailyMacros.carbs}g`;
        document.getElementById('totalFats').textContent = `${this.data.dailyMacros.fats}g`;

        // Update progress bars
        document.getElementById('proteinProgress').style.width = 
            `${Math.min((this.data.dailyMacros.protein / proteinGoal) * 100, 100)}%`;
        document.getElementById('carbsProgress').style.width = 
            `${Math.min((this.data.dailyMacros.carbs / carbsGoal) * 100, 100)}%`;
        document.getElementById('fatsProgress').style.width = 
            `${Math.min((this.data.dailyMacros.fats / fatsGoal) * 100, 100)}%`;
    }

    // Hydration Management
    addWater(amount) {
        this.data.waterIntake += amount;
        this.updateWaterDisplay();
        this.saveData();
        this.showNotification(`Added ${amount}ml of water!`);
    }

    resetWater() {
        this.data.waterIntake = 0;
        this.updateWaterDisplay();
        this.saveData();
        this.showNotification('Water intake reset!');
    }

    updateWaterDisplay() {
        document.getElementById('waterAmount').textContent = this.data.waterIntake;
        document.getElementById('waterGoal').textContent = this.data.waterGoal;
        
        const percentage = Math.min((this.data.waterIntake / this.data.waterGoal) * 100, 100);
        document.getElementById('bottleFill').style.height = `${percentage}%`;
    }

    // Timer Management
    startTimer() {
        if (!this.timer.isRunning) {
            this.timer.isRunning = true;
            this.timer.interval = setInterval(() => {
                this.timer.seconds++;
                if (this.timer.seconds >= 60) {
                    this.timer.minutes++;
                    this.timer.seconds = 0;
                }
                this.updateTimerDisplay();
            }, 1000);
            
            document.getElementById('startTimerBtn').textContent = 'Running...';
            this.speakText('Timer started');
        }
    }

    pauseTimer() {
        if (this.timer.isRunning) {
            this.timer.isRunning = false;
            clearInterval(this.timer.interval);
            document.getElementById('startTimerBtn').textContent = 'Start';
            this.speakText('Timer paused');
        }
    }

    resetTimer() {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);
        this.timer.seconds = 0;
        this.timer.minutes = 0;
        this.updateTimerDisplay();
        document.getElementById('startTimerBtn').textContent = 'Start';
        this.speakText('Timer reset');
    }

    updateTimerDisplay() {
        document.getElementById('timerMinutes').textContent = 
            this.timer.minutes.toString().padStart(2, '0');
        document.getElementById('timerSeconds').textContent = 
            this.timer.seconds.toString().padStart(2, '0');
    }

    startHIITTimer(workSeconds, restSeconds) {
        this.resetTimer();
        let isWorkPhase = true;
        let phaseSeconds = workSeconds;
        
        this.timer.isRunning = true;
        this.speakText(`HIIT timer started. ${workSeconds} seconds work, ${restSeconds} seconds rest`);
        
        this.timer.interval = setInterval(() => {
            this.timer.seconds++;
            phaseSeconds--;
            
            if (phaseSeconds <= 0) {
                if (isWorkPhase) {
                    this.speakText('Rest');
                    phaseSeconds = restSeconds;
                } else {
                    this.speakText('Work');
                    phaseSeconds = workSeconds;
                }
                isWorkPhase = !isWorkPhase;
            }
            
            if (this.timer.seconds >= 60) {
                this.timer.minutes++;
                this.timer.seconds = 0;
            }
            
            this.updateTimerDisplay();
        }, 1000);
    }

    speakText(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1;
            utterance.pitch = 1;
            speechSynthesis.speak(utterance);
        }
    }

    // Settings Management
    loadSettings() {
        document.getElementById('userWeight').value = this.data.user.weight;
        document.getElementById('userHeight').value = this.data.user.height;
        document.getElementById('userAge').value = this.data.user.age;
        document.getElementById('userGender').value = this.data.user.gender;
        document.getElementById('stepGoal').value = this.data.stepGoal;
        
        this.calculateBMR();
    }

    saveSettings() {
        this.data.user.weight = parseInt(document.getElementById('userWeight').value) || 70;
        this.data.user.height = parseInt(document.getElementById('userHeight').value) || 175;
        this.data.user.age = parseInt(document.getElementById('userAge').value) || 25;
        this.data.user.gender = document.getElementById('userGender').value;
        this.data.stepGoal = parseInt(document.getElementById('stepGoal').value) || 10000;
        
        this.saveData();
        this.calculateBMR();
        this.updateDashboard();
        this.updateMacroSummary();
        this.showNotification('Settings saved successfully!');
    }

    calculateBMR() {
        const { weight, height, age, gender } = this.data.user;
        const s = gender === 'male' ? 5 : -161;
        const bmr = Math.round((10 * weight) + (6.25 * height) - (5 * age) + s);
        
        document.getElementById('bmrValue').textContent = bmr;
        return bmr;
    }

    // Weekly Heatmap
    generateWeeklyHeatmap() {
        const heatmap = document.getElementById('weeklyHeatmap');
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        
        heatmap.innerHTML = '';
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'heatmap-day';
            dayElement.textContent = days[date.getDay()];
            
            // Check if there were activities on this day
            const dayActivities = this.data.activities.filter(activity => 
                new Date(activity.date).toDateString() === date.toDateString()
            );
            
            if (dayActivities.length > 0) {
                dayElement.classList.add('active');
            }
            
            heatmap.appendChild(dayElement);
        }
    }

    // Notifications
    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Initialize water display on load
    init() {
        this.updateWaterDisplay();
        this.updateTimerDisplay();
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new StepTracker();
    app.init();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    // Set up periodic reminders (every hour)
    setInterval(() => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('MY STEP Reminder', {
                body: 'Time to take a walk and drink some water!',
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2310b981"><path d="M13.5 5.5c-.28 0-.5-.22-.5-.5s.22-.5.5-.5.5.22.5.5-.22.5-.5.5zM9.5 6.5c-.28 0-.5-.22-.5-.5s.22-.5.5-.5.5.22.5.5-.22.5-.5.5z"/></svg>'
        });
    }, 3600000); // 1 hour
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}