# 🌱 Green Delhi – AI Pollution Dashboard

**Green Delhi** is an AI-powered pollution monitoring dashboard designed specifically for **Delhi residents**. It provides **real-time air quality data**, **AI-driven insights**, **personalized health advisories**, and a **citizen complaint platform** to report pollution-related issues.

The application combines **environmental data**, **GIS mapping**, and **artificial intelligence** to deliver **actionable insights** about air pollution across different areas of Delhi.

> 🚀 Built as a **single-page application (SPA)** that runs entirely in the browser — **no backend server required**.

---

## ✨ Key Features

### 🗺️ Real-time Pollution Map
- Interactive map showing **live AQI readings** across Delhi  
- **Color-coded markers** for quick air quality assessment  

### 🤖 AI-Powered Analysis
- **Google Gemini AI** generates personalized pollution insights  
- Station-wise pollution interpretation & trends  

### 📝 Complaint Management System
- Citizens can **report pollution issues**
- Track complaint **status & resolution**
- Admin dashboard for authorities  

### 📰 Live Media Hub
- Latest **news articles** on Delhi pollution
- Embedded **YouTube videos** for awareness  

### 🧪 Pollution Composition
- Detailed breakdown of:
  - PM2.5  
  - PM10  
  - NO₂  
  - SO₂  
  - CO  
- Health impact explanations  

### ❤️ Health Advisories
- Personalized health recommendations  
- Based on **current AQI levels**  

### 🧑‍💼 Admin Dashboard
- Complaint review & resolution
- Status updates for citizens  

### 📱 Fully Responsive
- Works on **desktop, tablet, and mobile**
- Mobile-first design  

### 🔐 Firebase Integration
- Secure **user authentication**
- Cloud **data storage** with Firestore  

### ⚡ No Build Required
- Runs directly in the browser  
- Built with **plain HTML, CSS & JavaScript**

---

## 🛠️ Technology Stack

| Layer | Technology |
|-----|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| Maps | Leaflet.js + OpenStreetMap |
| Database | Firebase Firestore |
| Auth | Firebase Authentication |
| AI | Google Gemini API |
| AQ Data | WAQI API |
| Media | YouTube Data API |
| News | NewsAPI.org / NewsData.io |
| Icons | Font Awesome |
| Animations | Animate.css |

---

## 📦 File Structure

```text
index.html          - Main HTML file
styles.css          - Global styling
config.js           - API keys & configuration
app.js              - Core application logic
firebase.js         - Firebase initialization
api.js              - External API calls
map.js              - Map rendering logic
ui-components.js    - UI rendering helpers
auth.js             - Authentication logic
complaints.js       - Complaint management system
