# MY STEP Tracker - React.js Version

A comprehensive health and fitness tracking web application built with React.js and Tailwind CSS. Features a green and white color scheme with all the advanced functionality from the PRD.

## 🚀 Quick Start

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Start Development Server**
```bash
npm start
```

3. **Open in Browser**
Navigate to `http://localhost:3000`

### Demo Login
- **Email:** demo@mystep.com
- **Password:** demo123

## 📋 Features Implemented

### ✅ **Authentication Portal**
- Email/Password validation
- Secure session handling
- Protected routes
- User profile setup

### ✅ **Command Center Dashboard**
- Net Calorie Gauge (Food - Activity)
- Step counter with progress tracking
- Activity summary cards
- Weekly progress heatmap
- BMR calculation display

### ✅ **Core Components**
- **Step Counter:** Manual logging with modal input
- **Calorie Gauge:** Real-time net calorie visualization
- **Activity Summary:** Today's activities breakdown
- **Weekly Heatmap:** 7-day activity intensity tracking

### 🔄 **Coming Soon**
- Activity Hub (Walk, Run, Ride logging)
- Food & Macro Calculator
- Hydration Station
- Performance Timer with HIIT presets
- Exercise Library
- Advanced Filter Engine
- Discipline Alarms
- Global Settings

## 🎨 **Design System**

### **Color Palette**
- **Primary Green:** #22c55e (primary-500)
- **Secondary Green:** #16a34a (primary-600)
- **Light Green:** #dcfce7 (primary-100)
- **White:** #ffffff
- **Gray Accents:** Various shades for text and backgrounds

### **Components**
- **Cards:** Rounded corners with hover effects
- **Buttons:** Gradient backgrounds with hover animations
- **Progress Bars:** Smooth animations with color coding
- **Gauges:** Circular progress indicators
- **Heatmaps:** Activity intensity visualization

## 🏗️ **Technical Architecture**

### **State Management**
- **Context API:** Global health data management
- **useReducer:** Complex state updates
- **localStorage:** Data persistence
- **Computed Values:** Real-time calculations

### **Key Features**
- **BMR Calculation:** Mifflin-St Jeor formula
- **Calorie Tracking:** MET-based activity calculations
- **Progress Tracking:** Visual progress indicators
- **Responsive Design:** Mobile-first approach

### **File Structure**
```
src/
├── contexts/
│   └── HealthContext.js      # Global state management
├── components/
│   ├── Layout/
│   │   ├── Sidebar.js        # Desktop navigation
│   │   └── MobileNav.js      # Mobile navigation
│   └── Dashboard/
│       ├── StepCounter.js    # Step tracking component
│       ├── CalorieGauge.js   # Net calorie visualization
│       ├── ActivitySummary.js # Activity overview
│       └── WeeklyHeatmap.js  # Progress heatmap
├── pages/
│   ├── Dashboard.js          # Main dashboard page
│   └── Auth.js              # Authentication page
├── App.js                   # Main app component
├── index.js                 # App entry point
└── index.css               # Tailwind CSS styles
```

## 🧮 **Calculations & Formulas**

### **BMR (Basal Metabolic Rate)**
```
Male: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5
Female: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) - 161
```

### **Calorie Burn Calculation**
```
Calories = (MET × weight_kg × duration_hours)
```

**MET Values:**
- Walking: 3.5
- Running (moderate): 8.5
- Running (fast): 11.5
- Cycling: 7.5

### **Net Calories**
```
Net Calories = Food Calories Consumed - Activity Calories Burned
```

## 📱 **Responsive Design**

### **Desktop (lg+)**
- Full sidebar navigation
- 3-column dashboard grid
- Hover effects and animations

### **Mobile (< lg)**
- Bottom tab navigation
- Single column layout
- Touch-friendly interactions

## 🔧 **Development**

### **Available Scripts**
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

### **Adding New Features**
1. Create component in appropriate folder
2. Add to routing in App.js
3. Update navigation menus
4. Add state management if needed

### **Customization**
- **Colors:** Modify `tailwind.config.js`
- **Animations:** Update CSS classes in `index.css`
- **Layout:** Adjust grid systems in components

## 🌟 **Key Highlights**

### **User Experience**
- **Intuitive Navigation:** Clear menu structure
- **Visual Feedback:** Progress bars and animations
- **Responsive Design:** Works on all devices
- **Fast Performance:** Optimized React components

### **Data Management**
- **Persistent Storage:** Data saved locally
- **Real-time Updates:** Instant UI updates
- **Computed Values:** Automatic calculations
- **State Synchronization:** Global state management

### **Visual Design**
- **Green Theme:** Consistent color scheme
- **Modern UI:** Clean and professional
- **Smooth Animations:** Engaging interactions
- **Accessibility:** Screen reader friendly

## 🚀 **Production Deployment**

### **Build for Production**
```bash
npm run build
```

### **Deploy Options**
- **Netlify:** Drag and drop `build` folder
- **Vercel:** Connect GitHub repository
- **GitHub Pages:** Use `gh-pages` package
- **Firebase Hosting:** Use Firebase CLI

## 🔮 **Future Enhancements**

### **Phase 2 Features**
- Complete all remaining pages
- Advanced filtering and analytics
- Data export functionality
- Social features and challenges

### **Phase 3 Features**
- PWA capabilities
- Offline functionality
- Push notifications
- Device integrations

## 📄 **License**

This project is open source and available under the MIT License.

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 **Support**

For questions or issues:
- Check the documentation
- Review the code comments
- Create an issue in the repository

---

**MY STEP Tracker** - Your comprehensive health and fitness companion! 🏃‍♂️💚