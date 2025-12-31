// Main application state and logic
const state = {
    view: 'dashboard',
    user: null,
    pollutionData: [],
    newsData: [],
    youtubeVideos: [],
    selectedVideo: null,
    readingArticle: null,
    complaints: [],
    selectedWard: null,
    aiAnalysis: "Click on any AQI marker to get AI-driven ward-specific insights and personalized pollution reduction tips.",
    pollutionComposition: null,
    selectedPollutant: null,
    loading: true,
    delhiCenter: CONFIG.DELHI_CENTER,
    authMode: 'login',
    geminiLoading: false,
    allComplaints: [],
    currentGeminiKeyIndex: 0
};

// Utility functions
function showToast(message, type = 'info') {
    const colors = {
        success: '#2E7D32',
        error: '#C62828',
        warning: '#F57C00',
        info: '#1976D2'
    };

    Toastify({
        text: message,
        duration: 3000,
        gravity: "top",
        position: "right",
        style: {
            background: colors[type] || colors.info
        },
        stopOnFocus: true,
        className: "animate__animated animate__fadeInUp"
    }).showToast();
}

function formatStatus(status) {
    const statusMap = {
        'pending': { label: 'Pending', class: 'status-pending', icon: '⏳' },
        'in-progress': { label: 'In Progress', class: 'status-in-progress', icon: '🔄' },
        'resolved': { label: 'Resolved', class: 'status-resolved', icon: '✅' },
        'rejected': { label: 'Rejected', class: 'status-rejected', icon: '❌' }
    };
    return statusMap[status] || statusMap.pending;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

function getAQIColor(aqi) {
    if (aqi > 300) return '#795548';
    if (aqi > 200) return '#D32F2F';
    if (aqi > 100) return '#FFA000';
    return '#388E3C';
}

function getAQIDescription(aqi) {
    if (aqi > 300) return 'Hazardous 🚨';
    if (aqi > 200) return 'Very Unhealthy ⚠️';
    if (aqi > 100) return 'Unhealthy 😷';
    if (aqi > 50) return 'Moderate 🙂';
    return 'Good 😊';
}

// Animation functions
function createFallingLeaves() {
    const leavesContainer = document.getElementById('leaves-container');
    if (!leavesContainer) return;

    const leafEmojis = ['🍃', '🌿', '🍂', '🍁', '🌱'];

    for (let i = 0; i < 15; i++) {
        const leaf = document.createElement('div');
        leaf.className = 'leaf-fall';
        leaf.innerHTML = leafEmojis[Math.floor(Math.random() * leafEmojis.length)];
        leaf.style.left = Math.random() * 100 + 'vw';
        leaf.style.fontSize = (Math.random() * 20 + 10) + 'px';
        leaf.style.animationDuration = (Math.random() * 10 + 10) + 's';
        leaf.style.animationDelay = Math.random() * 5 + 's';
        leavesContainer.appendChild(leaf);
    }
}

// State management
window.setState = (updates) => {
    Object.assign(state, updates);
    render();
};

window.navigate = (view) => {
    setState({ view });
};

// Initialize app
async function initializeApp() {
    try {
        const root = document.getElementById('root');
        root.innerHTML = `
            <div class="loading-overlay">
                <div class="loading-spinner"></div>
                <h2 style="color: var(--primary-green); margin-bottom: 10px; font-family: 'Montserrat', sans-serif;">Green Delhi</h2>
                <p style="color: var(--text-light);">Loading AI-Powered Pollution Dashboard...</p>
            </div>
        `;

        createFallingLeaves();

        // Load all data in parallel
        const [pollutionData, newsData, youtubeVideos] = await Promise.all([
            fetchPollution(),
            fetchNews(),
            fetchYouTubeVideos()
        ]);

        setState({
            loading: false,
            pollutionData,
            newsData,
            youtubeVideos,
            selectedVideo: youtubeVideos.length > 0 ? youtubeVideos[0] : null
        });

        showToast('🌿 Green Delhi Dashboard loaded successfully!', 'success');

    } catch (error) {
        console.error('App initialization error:', error);
        setState({
            loading: false,
            pollutionData: getMockPollution(),
            newsData: [],
            youtubeVideos: []
        });
        showToast('Using demo data - Check API configurations', 'warning');
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();

    window.addEventListener('error', (e) => {
        console.error('Global error:', e.error);
    });

    window.addEventListener('online', () => {
        showToast('Back online. Syncing data...', 'success');
        initializeApp();
    });

    window.addEventListener('offline', () => {
        showToast('You are offline. Using cached data.', 'warning');
    });
});