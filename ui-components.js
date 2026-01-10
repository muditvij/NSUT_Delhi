// UI Components
function render() {
    const root = document.getElementById('root');
    if (!root) return;

    switch (state.view) {
        case 'dashboard':
            root.innerHTML = `
                ${Header()}
                <div class="app-container">
                    <div class="dashboard-grid">
                        ${StatsSidebar()}
                        ${MapComponent()}
                        ${NewsPanel()}
                    </div>
                    ${state.pollutionComposition ? renderPollutionComposition() : ''}
                </div>
            `;
            if (state.pollutionData.length > 0) {
                setTimeout(initMap, 100);
            }
            break;

        case 'auth':
            root.innerHTML = `
                ${Header()}
                <div class="app-container">
                    ${AuthComponent()}
                </div>
            `;
            break;

        case 'newComplaint':
            root.innerHTML = `
                ${Header()}
                <div class="app-container">
                    ${ComplaintForm()}
                </div>
            `;
            break;

        case 'complaints':
            root.innerHTML = `
                ${Header()}
                <div class="app-container">
                    ${ComplaintsList()}
                </div>
            `;
            break;

        case 'readingArticle':
            root.innerHTML = `
                ${Header()}
                <div class="app-container">
                    ${ReaderMode()}
                </div>
            `;
            break;

        default:
            root.innerHTML = `
                ${Header()}
                <div class="app-container">
                    <div class="dashboard-grid">
                        ${StatsSidebar()}
                        ${MapComponent()}
                        ${NewsPanel()}
                    </div>
                </div>
            `;
            if (state.pollutionData.length > 0) {
                setTimeout(initMap, 100);
            }
    }
}

// Header Component
const Header = () => `
    <header class="animate__animated animate__fadeInDown">
        <div class="logo">
            <i class="fas fa-leaf"></i>
            <div>
                Green Delhi <span>🌱 AI-Powered Pollution Dashboard</span>
            </div>
        </div>
        <nav>
            ${state.user ? `
                <div class="user-info animate__animated animate__fadeIn">
                    <i class="fas fa-user-circle"></i>
                    ${state.user.email ? state.user.email.split('@')[0] : 'User'} ${state.user.isAdmin ? '<span class="eco-badge">Admin</span>' : ''}
                </div>
            ` : ''}
            <button onclick="navigate('dashboard')" class="${state.view === 'dashboard' ? 'active' : ''} animate__animated animate__fadeIn">
                <i class="fas fa-map-marked-alt"></i> Live Map
            </button>
            ${state.user ? `
                <button onclick="navigate('complaints')" class="${state.view === 'complaints' ? 'active' : ''} animate__animated animate__fadeIn">
                    <i class="fas fa-flag"></i> ${state.user.isAdmin ? 'All Complaints' : 'My Complaints'}
                </button>
                <button onclick="navigate('newComplaint')" class="animate__animated animate__fadeIn">
                    <i class="fas fa-plus-circle"></i> Report Issue
                </button>
            ` : ''}
            <button onclick="${state.user ? 'handleLogout()' : "navigate('auth')"}" class="${state.view === 'auth' ? 'active' : ''} animate__animated animate__fadeIn">
                <i class="fas fa-${state.user ? 'sign-out-alt' : 'sign-in-alt'}"></i>
                ${state.user ? 'Logout' : 'Login'}
            </button>
        </nav>
    </header>
`;

// Stats Sidebar Component
const StatsSidebar = () => {
    // Filter out invalid AQI values (0, NaN, null, undefined)
    const validData = state.pollutionData
        .map(s => Number(s.aqi))
        .filter(aqi => !isNaN(aqi) && aqi > 0);

    const avg = validData.length
        ? Math.floor(validData.reduce((a, b) => a + b, 0) / validData.length)
        : 'N/A';

    const max = validData.length
        ? Math.max(...validData)
        : 'N/A';

    const min = validData.length
        ? Math.min(...validData)
        : 'N/A';

    const color = getAQIColor(avg === 'N/A' ? 0 : avg);

    return `
        <div class="panel animate__animated animate__fadeInLeft">
            <div class="panel-header">
                <h3 class="panel-title">
                    <i class="fas fa-chart-line" style="color: ${color};"></i>
                    City Health Status
                </h3>
                <span class="eco-badge">
                    <i class="fas fa-sync-alt fa-spin"></i> Live
                </span>
            </div>
            
            <div class="stat-card" style="border-left-color: ${color}">
                <h4><i class="fas fa-wind"></i> Average AQI</h4>
                <div class="value" style="color:${color}">${avg}</div>
                <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                    <small>${avg === 'N/A' ? 'No Data' : getAQIDescription(avg)}</small>
                    <span class="stats-change ${avg > 200 ? 'negative-change' : 'positive-change'}">
                        <i class="fas fa-${avg > 200 ? 'arrow-up' : 'arrow-down'}"></i>
                        ${avg === 'N/A' ? '--' : (avg > 200 ? 'Critical' : 'Moderate')}
                    </span>
                </div>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card" style="border-left-color: ${getAQIColor(max === 'N/A' ? 0 : max)}">
                    <h4><i class="fas fa-exclamation-triangle"></i> Maximum</h4>
                    <div class="value" style="color:${getAQIColor(max === 'N/A' ? 0 : max)}">${max}</div>
                    <small>Worst area</small>
                </div>
                <div class="stat-card" style="border-left-color: ${getAQIColor(min === 'N/A' ? 0 : min)}">
                    <h4><i class="fas fa-check-circle"></i> Minimum</h4>
                    <div class="value" style="color:${getAQIColor(min === 'N/A' ? 0 : min)}">${min}</div>
                    <small>Cleanest area</small>
                </div>
            </div>

            <div class="ai-box animate__animated animate__pulse">
                <h3><i class="fas fa-microchip"></i> AI Analysis</h3>
                <div class="ai-content">
                    ${state.geminiLoading ? `
                        <div style="text-align: center; padding: 20px;">
                            <i class="fas fa-spinner fa-spin fa-2x" style="color: var(--primary-green);"></i>
                            <p style="margin-top: 10px;">Analyzing pollution sources...</p>
                        </div>
                    ` : state.aiAnalysis}
                </div>
                
                ${!state.geminiLoading && state.aiAnalysis.includes('Click') ? `
                    <div class="ai-actions">
                        <button onclick="fetchGeneralPollutionTips()" class="ai-btn ai-btn-primary">
                            <i class="fas fa-lightbulb"></i> Get General Tips
                        </button>
                        <button onclick="showPollutionComposition()" class="ai-btn ai-btn-secondary">
                            <i class="fas fa-chart-bar"></i> View Composition
                        </button>
                    </div>
                ` : ''}
            </div>

            <div style="background: #f8fdf8; padding: 15px; border-radius: var(--radius); border: 1px solid rgba(46, 125, 50, 0.2);">
                <h4><i class="fas fa-heartbeat" style="color: var(--danger);"></i> Health Advisory</h4>
                <ul style="padding-left: 20px; margin-top: 10px; font-size: 0.85rem;">
                    <li>${avg > 300 ? '❌ Avoid all outdoor activities' : avg > 200 ? '⚠️ Limit outdoor exposure' : '✅ Moderate outdoor activities OK'}</li>
                    <li>${avg > 150 ? '🏠 Keep windows closed' : '🪟 Ventilation recommended'}</li>
                    <li>${avg > 100 ? '😷 N95 masks advised outdoors' : '😊 Normal breathing OK'}</li>
                    <li>${avg > 200 ? '🏫 Schools may close' : '📚 Normal school operations'}</li>
                </ul>
            </div>
        </div>
    `;
};

// Map Component
const MapComponent = () => {
    return `
        <div class="map-wrapper animate__animated animate__zoomIn">
            <div id="map"></div>
            <div class="map-legend">
                <h4 style="margin-bottom: 10px; color: var(--text-dark);">
                    <i class="fas fa-map-marker-alt"></i> AQI Legend
                </h4>
                <div class="legend-item">
                    <div class="legend-color" style="background: #388E3C"></div>
                    <span>Good (0-100)</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: #FFA000"></div>
                    <span>Unhealthy (101-200)</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: #D32F2F"></div>
                    <span>Very Unhealthy (201-300)</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: #795548"></div>
                    <span>Hazardous (301+)</span>
                </div>
                <div style="margin-top: 10px; font-size: 0.75rem; color: #666;">
                    <i class="fas fa-mouse-pointer"></i> Click markers for AI analysis
                </div>
            </div>
        </div>
    `;
};

// News Panel Component
const NewsPanel = () => {
    const mainVideo = state.selectedVideo || (state.youtubeVideos.length > 0 ? state.youtubeVideos[0] : null);

    return `
        <div class="panel animate__animated animate__fadeInRight">
            <div class="panel-header">
                <h3 class="panel-title">
                    <i class="fas fa-newspaper" style="color: var(--accent-blue);"></i>
                    Live Media Center
                </h3>
                <span class="eco-badge">
                    <i class="fas fa-rss"></i> Updates
                </span>
            </div>

            <div class="video-player-container">
                ${mainVideo ? `
                    <div class="video-wrapper">
                        <iframe 
                            class="video-iframe"
                            src="https://www.youtube.com/embed/${mainVideo.id}?autoplay=0&mute=0&controls=1&modestbranding=1&rel=0" 
                            title="${mainVideo.title}"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                        </iframe>
                    </div>
                    <div class="video-info">
                        <h4>${mainVideo.title}</h4>
                        <small>${mainVideo.channel}</small>
                    </div>
                ` : `
                    <div style="text-align: center; padding: 40px; color: #666;">
                        <i class="fas fa-satellite-dish fa-2x"></i>
                        <p>Loading latest news videos...</p>
                    </div>
                `}
                
                <div class="video-thumbnails">
                    ${state.youtubeVideos.map((video, idx) => `
                        <div class="video-thumb ${mainVideo && mainVideo.id === video.id ? 'active' : ''}" 
                             onclick="setState({selectedVideo: state.youtubeVideos[${idx}]}); render();">
                            <img src="${video.thumbnail}" alt="${video.title}" onerror="this.src='https://images.unsplash.com/photo-1596464673856-12df52445831?w=120&h=80&fit=crop'">
                            <div style="padding: 5px; font-size: 0.7rem; background: rgba(0,0,0,0.7); color: white;">
                                ${video.title.substring(0, 30)}${video.title.length > 30 ? '...' : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <hr style="border: none; height: 1px; background: linear-gradient(to right, transparent, var(--primary-green), transparent); margin: 20px 0;">

            <h4 style="font-size: 1rem; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center;">
                <span><i class="fas fa-newspaper"></i> Latest Articles</span>
                <span class="eco-badge" style="background: var(--accent-blue);">
                    <i class="fas fa-clock"></i> Last 24h
                </span>
            </h4>
            
            <div id="news-feed" style="max-height: 400px; overflow-y: auto; padding-right: 5px;">
                ${state.newsData.length ? state.newsData.map((news, index) => `
                    <div class="news-item" onclick="openReaderMode(${index})">
                        <img src="${news.urlToImage}" alt="news" onerror="this.src='https://images.unsplash.com/photo-1596464673856-12df52445831?w=100&h=80&fit=crop'">
                        <div style="flex: 1;">
                            <h5>${news.title}</h5>
                            <p style="font-size: 0.85rem; color: #666; margin: 5px 0;">
                                ${(news.description || '').substring(0, 80)}${news.description && news.description.length > 80 ? '...' : ''}
                            </p>
                            <time>
                                <i class="far fa-clock"></i> ${getTimeAgo(news.publishedAt)}
                                <span style="margin-left: 10px; background: #e3f2fd; padding: 2px 8px; border-radius: 10px; font-size: 0.7rem;">
                                    ${news.source?.name || 'News'}
                                </span>
                            </time>
                        </div>
                    </div>
                `).join('') : `
                    <div class="empty-state">
                        <i class="fas fa-newspaper fa-2x"></i>
                        <p>Loading news updates...</p>
                    </div>
                `}
            </div>
        </div>
    `;
};

// Auth Component
const AuthComponent = () => {
    return `
        <div class="form-container">
            <h2 style="text-align: center; margin-bottom: 30px; color: var(--primary-green);">
                <i class="fas fa-leaf"></i> ${state.authMode === 'login' ? 'Welcome Back' : 'Join Green Delhi'}
            </h2>
            
            <form onsubmit="handleAuthFormSubmit(event)">
                <div class="form-group">
                    <label for="auth-email"><i class="fas fa-envelope"></i> Email Address</label>
                    <input type="email" id="auth-email" required placeholder="citizen@delhi.com">
                </div>
                
                <div class="form-group">
                    <label for="auth-password"><i class="fas fa-lock"></i> Password</label>
                    <input type="password" id="auth-password" required minlength="6" placeholder="••••••">
                </div>
                
                <button type="submit" class="btn-submit">
                    <i class="fas fa-${state.authMode === 'login' ? 'sign-in-alt' : 'user-plus'}"></i>
                    ${state.authMode === 'login' ? 'Login' : 'Create Account'}
                </button>
            </form>
            
            <div style="text-align: center; margin-top: 20px;">
                <p style="color: var(--text-light);">
                    ${state.authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
                    <button onclick="setState({authMode: '${state.authMode === 'login' ? 'signup' : 'login'}'}); render();" 
                            style="background: none; border: none; color: var(--primary-green); cursor: pointer; font-weight: 600;">
                        ${state.authMode === 'login' ? 'Sign up' : 'Login'}
                    </button>
                </p>
            </div>
            
            <div style="margin-top: 30px; padding: 20px; background: var(--light-green); border-radius: var(--radius);">
                <h4><i class="fas fa-info-circle"></i> Why Register?</h4>
                <ul style="margin-top: 10px; padding-left: 20px; font-size: 0.9rem;">
                    <li>Report pollution incidents in your area</li>
                    <li>Track your complaint status</li>
                    <li>Get personalized health advisories</li>
                    <li>Receive real-time alerts</li>
                </ul>
            </div>
        </div>
    `;
};

// Complaint Form Component
const ComplaintForm = () => {
    const delhiAreas = [
        "Connaught Place", "Karol Bagh", "Chanakyapuri", "Paharganj",
        "Rohini", "Dwarka", "Vasant Kunj", "Hauz Khas",
        "Malviya Nagar", "Saket", "Greater Kailash", "Nehru Place",
        "Kalkaji", "Okhla", "Jasola", "Sarita Vihar",
        "Lajpat Nagar", "Defence Colony", "South Extension", "Green Park",
        "Model Town", "Shahdara", "Seelampur", "Yamuna Vihar",
        "Mayur Vihar", "Patparganj", "Preet Vihar", "Krishna Nagar",
        "Geeta Colony", "IP Extension", "East Delhi", "North Delhi",
        "West Delhi", "Central Delhi", "New Delhi", "Old Delhi"
    ];

    return `
        <div class="form-container">
            <h2 style="text-align: center; margin-bottom: 30px; color: var(--primary-green);">
                <i class="fas fa-flag"></i> Report Pollution Issue
            </h2>
            
            <form onsubmit="handleComplaintFormSubmit(event)">
                <div class="form-group">
                    <label for="complaint-title"><i class="fas fa-heading"></i> Issue Title</label>
                    <input type="text" id="complaint-title" required placeholder="e.g., Open Waste Burning in Park">
                </div>
                
                <div class="form-group">
                    <label for="complaint-description"><i class="fas fa-file-alt"></i> Description</label>
                    <textarea id="complaint-description" rows="4" required placeholder="Describe the issue in detail..."></textarea>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div class="form-group">
                        <label for="complaint-area"><i class="fas fa-map-marker-alt"></i> Area Name</label>
                        <select id="complaint-area" required>
                            <option value="">Select Area</option>
                            ${delhiAreas.map(area => `<option value="${area}">${area}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="complaint-location"><i class="fas fa-location-dot"></i> Specific Location</label>
                        <input type="text" id="complaint-location" required placeholder="e.g., Near Sector 15 Market">
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div class="form-group">
                        <label for="pollution-type"><i class="fas fa-smog"></i> Pollution Type</label>
                        <select id="pollution-type" required>
                            <option value="">Select Type</option>
                            <option value="air">Air Pollution</option>
                            <option value="water">Water Pollution</option>
                            <option value="noise">Noise Pollution</option>
                            <option value="waste">Waste Management</option>
                            <option value="construction">Construction Dust</option>
                            <option value="industrial">Industrial Emission</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="severity"><i class="fas fa-exclamation-triangle"></i> Severity Level</label>
                        <select id="severity" required>
                            <option value="">Select Severity</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>
                </div>
                
                <div style="margin-top: 20px; padding: 15px; background: #fff8e1; border-radius: var(--radius);">
                    <h5 style="color: #f57c00; margin-bottom: 10px;"><i class="fas fa-lightbulb"></i> Tips for Effective Reporting</h5>
                    <ul style="font-size: 0.85rem; padding-left: 20px;">
                        <li>Include specific landmarks for location</li>
                        <li>Mention date and time of incident</li>
                        <li>Note any visible sources of pollution</li>
                        <li>Be as detailed as possible in description</li>
                    </ul>
                </div>
                
                <button type="submit" class="btn-submit" style="margin-top: 30px;">
                    <i class="fas fa-paper-plane"></i> Submit Complaint
                </button>
            </form>
        </div>
    `;
};

// Complaints List Component
const ComplaintsList = () => {
    const complaints = state.allComplaints;
    const userComplaints = state.user?.isAdmin ? complaints : complaints.filter(c => c.userId === state.user?.uid);

    return `
        <div style="max-width: 1000px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="color: var(--text-dark);">
                    <i class="fas fa-flag"></i> ${state.user?.isAdmin ? 'All Complaints' : 'My Complaints'}
                </h2>
                <div style="display: flex; gap: 15px;">
                    <button onclick="navigate('newComplaint')" style="
                        padding: 10px 25px;
                        background: var(--primary-green);
                        color: white;
                        border: none;
                        border-radius: 30px;
                        cursor: pointer;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    ">
                        <i class="fas fa-plus"></i> New Complaint
                    </button>
                    <button onclick="loadComplaints()" style="
                        padding: 10px 25px;
                        background: transparent;
                        border: 2px solid var(--primary-green);
                        color: var(--primary-green);
                        border-radius: 30px;
                        cursor: pointer;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    ">
                        <i class="fas fa-sync-alt"></i> Refresh
                    </button>
                </div>
            </div>
            
            ${userComplaints.length > 0 ? `
                <div style="background: var(--white); border-radius: var(--radius-lg); padding: 20px; box-shadow: var(--shadow);">
                    ${userComplaints.map(complaint => {
        const statusInfo = formatStatus(complaint.status);
        return `
                            <div class="complaint-card ${statusInfo.class}">
                                <div style="display: flex; justify-content: space-between; align-items: start;">
                                    <div style="flex: 1;">
                                        <h3 style="margin-bottom: 10px; color: var(--text-dark);">${complaint.title}</h3>
                                        <p style="color: #666; margin-bottom: 15px;">${complaint.description}</p>
                                        
                                        <div style="display: flex; gap: 15px; flex-wrap: wrap;">
                                            <span style="background: var(--light-green); padding: 5px 15px; border-radius: 15px; font-size: 0.85rem;">
                                                <i class="fas fa-map-marker-alt"></i> ${complaint.areaName}
                                            </span>
                                            <span style="background: #e3f2fd; padding: 5px 15px; border-radius: 15px; font-size: 0.85rem;">
                                                <i class="fas fa-smog"></i> ${complaint.pollutionType}
                                            </span>
                                            <span style="background: #fff3e0; padding: 5px 15px; border-radius: 15px; font-size: 0.85rem;">
                                                <i class="fas fa-exclamation-triangle"></i> ${complaint.severity}
                                            </span>
                                        </div>
                                        
                                        <div class="complaint-meta">
                                            <div>
                                                <i class="far fa-user"></i> ${complaint.userName}
                                                <span style="margin-left: 15px;"><i class="far fa-clock"></i> ${formatDate(complaint.createdAt)}</span>
                                            </div>
                                            <div style="background: ${statusInfo.class === 'status-pending' ? '#fff3e0' : statusInfo.class === 'status-resolved' ? '#e8f5e9' : '#ffebee'}; padding: 3px 10px; border-radius: 12px; font-weight: 500;">
                                                ${statusInfo.icon} ${statusInfo.label}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                ${state.user?.isAdmin && complaint.status === 'pending' ? `
                                    <div class="complaint-actions">
                                        <button onclick="updateComplaintStatus('${complaint.id}', 'in-progress')" class="action-btn btn-approve">
                                            <i class="fas fa-play"></i> Start Progress
                                        </button>
                                        <button onclick="updateComplaintStatus('${complaint.id}', 'rejected')" class="action-btn btn-reject">
                                            <i class="fas fa-times"></i> Reject
                                        </button>
                                    </div>
                                ` : ''}
                                
                                ${complaint.status === 'in-progress' && state.user?.isAdmin ? `
                                    <div class="complaint-actions">
                                        <button onclick="updateComplaintStatus('${complaint.id}', 'resolved')" class="action-btn btn-approve">
                                            <i class="fas fa-check"></i> Mark Resolved
                                        </button>
                                    </div>
                                ` : ''}
                            </div>
                        `;
    }).join('')}
                </div>
            ` : `
                <div class="empty-state">
                    <i class="fas fa-inbox fa-3x" style="margin-bottom: 20px; color: var(--gray-300);"></i>
                    <h3 style="color: var(--text-light); margin-bottom: 10px;">No complaints yet</h3>
                    <p style="color: var(--text-light); margin-bottom: 30px;">
                        ${state.user?.isAdmin ? 'No complaints have been submitted yet.' : 'You haven\'t submitted any complaints yet.'}
                    </p>
                    <button onclick="navigate('newComplaint')" style="
                        padding: 12px 30px;
                        background: var(--primary-green);
                        color: white;
                        border: none;
                        border-radius: 30px;
                        cursor: pointer;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        margin: 0 auto;
                    ">
                        <i class="fas fa-plus"></i> Report Your First Issue
                    </button>
                </div>
            `}
        </div>
    `;
};

// Reader Mode Component
window.openReaderMode = function (index) {
    window.scrollTo(0, 0);
    setState({
        readingArticle: { ...state.newsData[index] }, // Create a copy to handle local state like loading
        view: 'readingArticle'
    });
};

window.closeReaderMode = function () {
    setState({
        readingArticle: null,
        view: 'dashboard'
    });
};

const ReaderMode = () => {
    if (!state.readingArticle) {
        closeReaderMode();
        return '';
    }

    const article = state.readingArticle;

    return `
        <div class="reader-mode animate__animated animate__fadeIn">
            <button onclick="closeReaderMode()" class="back-btn" style="margin-bottom: 20px;">
                <i class="fas fa-arrow-left"></i> Back to Dashboard
            </button>
            
            <h1>${article.title}</h1>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; color: var(--text-light);">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <span><i class="far fa-newspaper"></i> ${article.source?.name || 'News Source'}</span>
                    <span><i class="far fa-clock"></i> ${getTimeAgo(article.publishedAt)}</span>
                </div>
                <button onclick="window.open('${article.url || '#'}', '_blank')" style="
                    padding: 8px 20px;
                    background: var(--primary-green);
                    color: white;
                    border: none;
                    border-radius: 20px;
                    cursor: pointer;
                    font-size: 0.9rem;
                ">
                    <i class="fas fa-external-link-alt"></i> Read Full Article
                </button>
            </div>
            
            ${article.urlToImage ? `
                <img src="${article.urlToImage}" alt="${article.title}" onerror="this.style.display='none'">
            ` : ''}
            
            <div class="content">
                <div style="background: #f8fdf8; padding: 20px; border-radius: var(--radius); margin: 30px 0; border-left: 4px solid var(--primary-green);">
                    <h4 style="color: var(--primary-green); margin-bottom: 10px;">
                        <i class="fas fa-brain"></i> AI Summary
                    </h4>
                    
                    ${article.aiSummary ? `
                        <p>${article.aiSummary}</p>
                    ` : article.aiSummaryLoading ? `
                        <div style="text-align: center; color: #666;">
                            <i class="fas fa-spinner fa-spin"></i> Generating summary...
                        </div>
                    ` : `
                        <p style="margin-bottom: 15px; color: #666; font-size: 0.9rem;">
                            Get a quick 30-50 word summary of this news specifically generated by Gemini AI.
                        </p>
                        <button onclick="generateNewsSummary('${article.title.replace(/'/g, "\\'")}')" class="ai-btn ai-btn-primary" style="width: auto;">
                            <i class="fas fa-magic"></i> Generate Summary
                        </button>
                    `}
                </div>
                
                <p style="font-size: 1.1rem; font-weight: 500; color: var(--text-dark); margin-bottom: 20px;">
                    ${article.description || ''}
                </p>

                ${article.content ? `
                    <p>${article.content.substring(0, 500)}${article.content.length > 500 ? '...' : ''}</p>
                ` : ''}
            </div>
        </div>
    `;
};

// Pollution Composition Component
function renderPollutionComposition() {
    if (!state.pollutionComposition) return '';

    const maxValue = Math.max(...state.pollutionComposition.map(p => p.value));

    return `
        <div class="pollution-composition animate__animated animate__fadeIn">
            <div class="pollution-header">
                <h3><i class="fas fa-chart-pie"></i> Pollution Composition</h3>
                <span class="eco-badge">Real-time Estimate</span>
            </div>
            
            <div class="pollution-chart">
                ${state.pollutionComposition.map(pollutant => `
                    <div class="pollutant-bar" onclick="showPollutantDetails('${pollutant.name}')">
                        <div class="bar" style="height: ${(pollutant.value / maxValue) * 150}px; background: ${pollutant.color};"></div>
                        <div class="pollutant-label">${pollutant.name}</div>
                        <div class="pollutant-value">${pollutant.value}${pollutant.unit ? ' ' + pollutant.unit : ''}</div>
                    </div>
                `).join('')}
            </div>
            
            <div id="pollutant-details" class="pollutant-details" style="${state.selectedPollutant ? 'display: block;' : 'display: none;'}">
                ${state.selectedPollutant ? getPollutantDetails(state.selectedPollutant) : ''}
            </div>
            
            <div style="text-align: center; margin-top: 20px;">
                <button onclick="fetchGeneralPollutionTips()" class="btn-submit" style="width: auto; padding: 10px 30px;">
                    <i class="fas fa-leaf"></i> Get AI Tips to Reduce Pollution
                </button>
            </div>
        </div>
    `;
}

function getPollutantDetails(pollutant) {
    const pollutantInfo = {
        'PM2.5': {
            causes: ['Vehicle exhaust', 'Industrial emissions', 'Biomass burning', 'Construction dust'],
            effects: ['Respiratory issues', 'Heart disease', 'Reduced lung function', 'Premature death'],
            reduction: ['Use public transport', 'Install air purifiers', 'Avoid burning waste', 'Plant trees']
        },
        'PM10': {
            causes: ['Road dust', 'Construction activities', 'Industrial processes', 'Agriculture'],
            effects: ['Eye irritation', 'Sinus problems', 'Bronchitis', 'Asthma attacks'],
            reduction: ['Water sprinkling on roads', 'Cover construction sites', 'Use dust suppressants', 'Green barriers']
        },
        'NO₂': {
            causes: ['Vehicle emissions', 'Power plants', 'Industrial boilers', 'Heating systems'],
            effects: ['Airway inflammation', 'Increased asthma risk', 'Lung damage', 'Respiratory infections'],
            reduction: ['Switch to electric vehicles', 'Use cleaner fuels', 'Improve public transport', 'Vehicle maintenance']
        },
        'O₃': {
            causes: ['Chemical reactions in sunlight', 'Vehicle emissions', 'Industrial VOCs', 'Solvent use'],
            effects: ['Chest pain', 'Coughing', 'Throat irritation', 'Lung tissue damage'],
            reduction: ['Reduce VOC emissions', 'Plant ozone-resistant trees', 'Avoid outdoor activities in afternoon', 'Use low-VOC products']
        }
    };

    const info = pollutantInfo[pollutant.name] || {
        causes: ['Various sources'],
        effects: ['Health impacts vary'],
        reduction: ['General pollution control measures']
    };

    return `
        <h4><i class="fas fa-info-circle" style="color: ${pollutant.color};"></i> ${pollutant.name} Details</h4>
        <p><strong>Current Level:</strong> ${pollutant.value} ${pollutant.unit || 'units'}</p>
        
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 15px;">
            <div style="background: #f0f7f0; padding: 15px; border-radius: 8px;">
                <h5 style="color: var(--danger); margin-bottom: 8px;"><i class="fas fa-industry"></i> Main Causes</h5>
                <ul style="font-size: 0.85rem;">
                    ${info.causes.map(cause => `<li>${cause}</li>`).join('')}
                </ul>
            </div>
            
            <div style="background: #fff0f0; padding: 15px; border-radius: 8px;">
                <h5 style="color: #c62828; margin-bottom: 8px;"><i class="fas fa-heartbeat"></i> Health Effects</h5>
                <ul style="font-size: 0.85rem;">
                    ${info.effects.map(effect => `<li>${effect}</li>`).join('')}
                </ul>
            </div>
            
            <div style="background: #f0f8ff; padding: 15px; border-radius: 8px;">
                <h5 style="color: var(--info); margin-bottom: 8px;"><i class="fas fa-leaf"></i> Reduction Tips</h5>
                <ul style="font-size: 0.85rem;">
                    ${info.reduction.map(tip => `<li>${tip}</li>`).join('')}
                </ul>
            </div>
        </div>
        
        <button onclick="fetchPollutantSpecificTips('${pollutant.name}')" class="know-more-btn" style="margin-top: 15px;">
            <i class="fas fa-leaf"></i> Get AI Tips for ${pollutant.name} Reduction
        </button>
    `;
}