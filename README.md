# NSUT_Delhi
Green Delhi - AI Pollution Dashboard
Project Overview
Green Delhi is an AI-powered pollution monitoring dashboard designed specifically for Delhi residents. It provides real-time air quality data, personalized health advisories, and a platform for citizens to report pollution issues. The dashboard combines environmental data with artificial intelligence to deliver actionable insights about air pollution in different areas of Delhi.

The application features an interactive map showing live AQI (Air Quality Index) levels across Delhi, AI-generated analysis for specific locations, a complaint reporting system, and a media center with latest pollution-related news and videos. It's built as a single-page application that works entirely in the browser with no server-side requirements.

Key Features
Real-time Pollution Map - Interactive map showing live AQI readings across Delhi with color-coded markers

AI-Powered Analysis - Gemini AI provides personalized pollution insights for each monitoring station

Complaint Management - Citizens can report pollution issues and track their resolution status

Live Media Hub - Latest news articles and YouTube videos about Delhi's air quality

Pollution Composition - Detailed breakdown of pollutants (PM2.5, PM10, NO₂, etc.) with health impacts

Health Advisories - Personalized health recommendations based on current pollution levels

Admin Dashboard - For environmental officers to manage and resolve citizen complaints

Responsive Design - Works on desktop, tablet, and mobile devices

Firebase Integration - Secure user authentication and data storage

No Build Required - Runs directly in the browser with plain HTML/CSS/JS

Setup Instructions
Prerequisites
Modern web browser (Chrome, Firefox, Safari, Edge)

Text editor for configuration

API keys (all available for free)

API Keys Required
Firebase - for database and authentication

Google Gemini AI - for AI analysis

WAQI - for air quality data

YouTube Data API - for news videos

News API - for articles (NewsAPI.org or NewsData.io)

Quick Setup
Clone the repository:

bash
git clone https://github.com/yourusername/green-delhi-app.git
cd green-delhi-app
Open config.js and replace all placeholder API keys with your actual keys

Open index.html in your web browser - that's it!

Firebase Setup Note
After setting up Firebase, create a composite index in Firestore:

Collection: complaints

Fields: userId (Ascending), createdAt (Descending)

Or click the link provided in the console error message when you first load complaints.

File Structure
text
index.html          - Main HTML file
styles.css          - All styling
config.js           - API configuration
app.js              - Main application logic
firebase.js         - Firebase initialization
api.js              - External API calls
map.js              - Map functionality
ui-components.js    - UI rendering
auth.js             - Authentication
complaints.js       - Complaint system
Deployment Options
Netlify (Recommended)
Push code to GitHub

Connect repository at netlify.com

Automatic deployment

Firebase Hosting
bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
GitHub Pages
Create repo named username.github.io

Push code

Enable Pages in repository settings

Troubleshooting
API Errors - Verify all API keys in config.js are correct and active

Firebase Index Error - Create the composite index as described above

Map Not Loading - Check internet connection and refresh page

AI Not Responding - Verify Gemini API key and check quota limits

Technology Stack
Frontend: Vanilla HTML5, CSS3, JavaScript (ES6+)

Maps: Leaflet.js with OpenStreetMap tiles

Database: Firebase Firestore

Authentication: Firebase Auth

AI: Google Gemini API

External APIs: WAQI, YouTube Data API, News APIs

Styling: Custom CSS with CSS Variables

Icons: Font Awesome

Animations: Animate.css

License
MIT License - Open source and free to use, modify, and distribute.
