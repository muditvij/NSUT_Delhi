// API Service functions
async function fetchPollution() {
    try {
        const response = await fetch(`https://api.waqi.info/map/bounds/?token=${CONFIG.WAQI_TOKEN}&latlng=${CONFIG.DELHI_BOUNDS.south},${CONFIG.DELHI_BOUNDS.west},${CONFIG.DELHI_BOUNDS.north},${CONFIG.DELHI_BOUNDS.east}`);
        const data = await response.json();

        if (data.status === 'ok' && data.data.length > 0) {
            // Fetch detailed data for each station to get components
            const stationsWithDetails = await Promise.all(
                data.data.map(async station => {
                    const detailedComponents = await fetchStationDetails(station.uid);
                    return {
                        uid: station.uid,
                        lat: station.lat,
                        lon: station.lon,
                        aqi: station.aqi,
                        station: { name: station.station?.name || `Station ${station.uid}` },
                        components: detailedComponents || generateEstimatedComponents(Number(station.aqi))
                    };
                })
            );
            return stationsWithDetails;
        }
    } catch (error) {
        console.log('WAQI API failed, using mock data');
    }

    return getMockPollution();
}

async function fetchStationDetails(uid) {
    try {
        const response = await fetch(`https://api.waqi.info/feed/@${uid}/?token=${CONFIG.WAQI_TOKEN}`);
        const data = await response.json();

        if (data.status === 'ok' && data.data && data.data.iaqi) {
            const iaqi = data.data.iaqi;
            return {
                pm25: iaqi.pm25 ? iaqi.pm25.v : null,
                pm10: iaqi.pm10 ? iaqi.pm10.v : null,
                no2: iaqi.no2 ? iaqi.no2.v : null,
                o3: iaqi.o3 ? iaqi.o3.v : null,
                so2: iaqi.so2 ? iaqi.so2.v : null,
                co: iaqi.co ? iaqi.co.v : null
            };
        }
    } catch (error) {
        console.warn(`Failed to fetch details for station ${uid}`, error);
    }
    return null;
}

// Helper: Generate estimated components based on AQI
function generateEstimatedComponents(aqi) {
    // Ratios based on typical Delhi pollution composition
    // PM2.5 is usually the dominant pollutant
    const pm25 = Math.floor(aqi * (0.6 + Math.random() * 0.2));
    const pm10 = Math.floor(aqi * (0.8 + Math.random() * 0.3));
    const no2 = Math.floor(aqi * (0.1 + Math.random() * 0.1));
    const o3 = Math.floor(aqi * (0.1 + Math.random() * 0.15));

    return {
        pm25: pm25,
        pm10: pm10,
        no2: no2,
        o3: o3,
        co: (aqi * 0.05).toFixed(1),
        so2: Math.floor(aqi * 0.05)
    };
}

function getMockPollution() {
    const stations = [
        { name: "Connaught Place", lat: 28.6358, lon: 77.2245 },
        { name: "Nehru Place", lat: 28.5504, lon: 77.2502 },
        { name: "Rohini Sector 16", lat: 28.7041, lon: 77.1025 },
        { name: "Central Delhi", lat: 28.6139, lon: 77.2090 },
        { name: "Jasola Vihar", lat: 28.5273, lon: 77.2847 },
        { name: "Dwarka", lat: 28.5809, lon: 77.0540 },
        { name: "Punjabi Bagh", lat: 28.6700, lon: 77.1200 },
        { name: "Laxmi Nagar", lat: 28.6275, lon: 77.2769 }
    ];

    return stations.map((station, index) => ({
        uid: index + 1,
        lat: station.lat,
        lon: station.lon,
        aqi: Math.floor(Math.random() * 300) + 50,
        station: { name: station.name },
        components: {
            pm25: Math.floor(Math.random() * 150) + 30,
            pm10: Math.floor(Math.random() * 200) + 40,
            no2: Math.floor(Math.random() * 80) + 10,
            o3: Math.floor(Math.random() * 100) + 20
        }
    }));
}

async function fetchYouTubeVideos() {
    const CACHE_KEY = 'youtube_cache_v2';
    const CACHE_TIME_KEY = 'youtube_cache_v2_time';
    const CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours

    // Check cache first
    const cachedData = localStorage.getItem(CACHE_KEY);
    const cachedTime = localStorage.getItem(CACHE_TIME_KEY);

    if (cachedData && cachedTime) {
        const now = new Date().getTime();
        if (now - parseInt(cachedTime) < CACHE_DURATION) {
            console.log('Using cached YouTube data');
            return JSON.parse(cachedData);
        }
    }

    try {
        // Use a more specific query to reduce quota usage
        const query = encodeURIComponent('Delhi air pollution AQI latest update');

        const response = await fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=4&key=${CONFIG.YOUTUBE_KEY}&relevanceLanguage=en&regionCode=IN&order=date`
        );

        let videos = [];

        if (!response.ok) {
            // ... (existing fallback logic kept, but we need to structure it to save to cache if successful)
            // Actually, let's keep the existing fallback logic structure but capture the result to save it.

            // Try with alternative query if first fails
            const altQuery = encodeURIComponent('Delhi pollution');
            const altResponse = await fetch(
                `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${altQuery}&type=video&maxResults=4&key=${CONFIG.YOUTUBE_KEY}&relevanceLanguage=en&regionCode=IN`
            );

            if (!altResponse.ok) {
                throw new Error(`YouTube API error`);
            }

            const data = await altResponse.json();
            if (data.items && data.items.length > 0) {
                videos = data.items.map(item => ({
                    id: item.id.videoId,
                    title: item.snippet.title,
                    thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
                    channel: item.snippet.channelTitle
                }));
            }
        } else {
            const data = await response.json();
            if (data.items && data.items.length > 0) {
                videos = data.items.map(item => ({
                    id: item.id.videoId,
                    title: item.snippet.title,
                    thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
                    channel: item.snippet.channelTitle
                }));
            }
        }

        if (videos.length > 0) {
            localStorage.setItem(CACHE_KEY, JSON.stringify(videos));
            localStorage.setItem(CACHE_TIME_KEY, new Date().getTime().toString());
            return videos;
        }

    } catch (error) {
        console.log('YouTube API failed, using fallback/cached videos:', error);
        // If API fails but we have old cache, might be better to return that than static fallback? 
        // For now, let's fall back to static if cache is expired/missing to ensure something shows.
        if (cachedData) {
            console.log('API failed, returning stale cache');
            return JSON.parse(cachedData);
        }
    }

    // Reliable fallback videos that work without API
    return [
        { id: 'l9ViA0p1tQ8', title: 'Delhi Air Quality Crisis', thumbnail: 'https://i.ytimg.com/vi/l9ViA0p1tQ8/mqdefault.jpg', channel: 'NDTV' },
        { id: 'Xmm3Kp5opL4', title: 'Delhi Smog Report', thumbnail: 'https://i.ytimg.com/vi/Xmm3Kp5opL4/mqdefault.jpg', channel: 'India Today' },
        { id: '2g811Eo7K8U', title: 'Pollution in Delhi', thumbnail: 'https://i.ytimg.com/vi/2g811Eo7K8U/mqdefault.jpg', channel: 'BBC News' },
        { id: 't0v7hKZ4G-U', title: 'Anti-Pollution Measures', thumbnail: 'https://i.ytimg.com/vi/t0v7hKZ4G-U/mqdefault.jpg', channel: 'Times Now' }
    ];
}

async function fetchNews() {
    try {
        // Use NewsData.io API
        const response = await fetch(
            `https://newsdata.io/api/1/news?apikey=${CONFIG.NEWS_API_KEY}&q=delhi pollution&language=en`
        );

        if (!response.ok) {
            throw new Error(`News API error: ${response.status}`);
        }

        const data = await response.json();

        if (data.results && data.results.length > 0) {
            return data.results.slice(0, 6).map(article => {
                const fallbackImages = [
                    'https://images.unsplash.com/photo-1596464673856-12df52445831?w=500&h=300&fit=crop',
                    'https://images.unsplash.com/photo-1582200788320-a29281a8c62c?w=500&h=300&fit=crop',
                    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=500&h=300&fit=crop'
                ];

                const randomImage = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];

                const cleanText = (text) => {
                    if (!text) return '';
                    if (text.toLowerCase().includes('only available in paid plans')) {
                        // Remove the specific phrase and surrounding junk if possible, or clear if it's the main content
                        // Often the content is JUST that phrase.
                        if (text.length < 100) return '';
                        return text.replace(/only available in paid plans/gi, '').trim();
                    }
                    return text;
                };

                const cleanedContent = cleanText(article.content);
                const cleanedDescription = cleanText(article.description);

                return {
                    title: article.title || 'Delhi Pollution News',
                    description: cleanedDescription || 'Latest updates on Delhi air quality',
                    content: cleanedContent || cleanedDescription || 'Read full article at source.',
                    urlToImage: article.image_url || randomImage,
                    publishedAt: article.pubDate || new Date().toISOString(),
                    source: { name: article.source_id || 'News Source' },
                    url: article.link || '#'
                };
            });
        }
    } catch (error) {
        console.error('News API failed:', error);
    }

    // Fallback to static news
    return [
        {
            title: 'Delhi AQI remains severe, schools closed',
            description: 'Air quality continues to be hazardous in Delhi',
            content: 'Delhi\'s air quality remained in severe category with AQI crossing 450 in several areas.',
            urlToImage: 'https://images.unsplash.com/photo-1596464673856-12df52445831?w=500&h=300&fit=crop',
            publishedAt: new Date().toISOString(),
            source: { name: 'Times of India' },
            url: '#'
        },
        {
            title: 'GRAP Stage IV implemented in Delhi-NCR',
            description: 'Strict anti-pollution measures enforced',
            content: 'Commission for Air Quality Management implements Stage IV of GRAP across Delhi-NCR.',
            urlToImage: 'https://images.unsplash.com/photo-1582200788320-a29281a8c62c?w=500&h=300&fit=crop',
            publishedAt: new Date(Date.now() - 86400000).toISOString(),
            source: { name: 'Hindustan Times' },
            url: '#'
        }
    ];
}
// Gemini AI Functions
async function callGeminiAPI(prompt, model = 'gemini-2.5-flash') {
    const apiKey = CONFIG.GEMINI_API_KEYS[0];

    if (!apiKey || apiKey.includes('YOUR_GEMINI_API_KEY')) {
        throw new Error('API key not configured');
    }

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1000
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`API error: ${response.status} - ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated";
    } catch (error) {
        console.error('Gemini API call failed:', error);
        throw error;
    }
}

window.fetchGeminiAnalysis = async function (stationName, aqi, coordinates) {
    setState({ geminiLoading: true });

    try {
        const prompt = `As an environmental AI expert, provide concise analysis for Delhi's ${stationName} area with AQI ${aqi}. 
Include: 
1. Main pollution sources in this area
2. Health precautions for residents
3. 2 practical reduction tips
Keep response under 150 words.`;

        const response = await callGeminiAPI(prompt);
        const formattedResponse = formatAIResponse(response);

        const composition = [
            { name: 'PM2.5', value: Math.floor(Math.random() * 40) + 20, color: '#795548', unit: 'µg/m³' },
            { name: 'PM10', value: Math.floor(Math.random() * 50) + 25, color: '#F57C00', unit: 'µg/m³' },
            { name: 'NO₂', value: Math.floor(Math.random() * 30) + 15, color: '#2196F3', unit: 'ppb' },
            { name: 'O₃', value: Math.floor(Math.random() * 35) + 20, color: '#9C27B0', unit: 'ppb' },
            { name: 'CO', value: Math.floor(Math.random() * 20) + 5, color: '#607D8B', unit: 'ppm' },
            { name: 'SO₂', value: Math.floor(Math.random() * 15) + 5, color: '#FF5722', unit: 'ppb' }
        ];

        setState({
            aiAnalysis: `
                <div style="border-left: 4px solid var(--primary-green); padding-left: 15px;">
                    <h4 style="margin-bottom: 5px; color: var(--text-dark);">
                        <i class="fas fa-microchip"></i> AI Analysis: ${stationName}
                    </h4>
                    <div class="eco-badge">AQI: ${aqi} | ${getAQIDescription(aqi)}</div>
                    
                    <div style="margin-top: 15px; background: #f8fdf8; padding: 15px; border-radius: 8px; font-size: 0.9rem;">
                        ${formattedResponse}
                    </div>
                    
                    <div style="margin-top: 15px; display: flex; gap: 10px;">
                        <button onclick="showPollutionComposition()" class="ai-btn ai-btn-primary">
                            <i class="fas fa-chart-pie"></i> View Composition
                        </button>
                    </div>
                </div>
            `,
            pollutionComposition: composition,
            geminiLoading: false
        });

        showToast(`AI Analysis generated for ${stationName}`, 'success');
    } catch (error) {
        console.error('AI analysis failed:', error);
        const fallbackResponse = generateMockAIResponse(stationName, aqi);
        setState({
            aiAnalysis: fallbackResponse,
            geminiLoading: false
        });
        showToast('Using offline analysis', 'info');
    }
};

function generateMockAIResponse(stationName, aqi) {
    const responses = {
        "Connaught Place": `🚗 <strong>Primary Cause:</strong> Heavy vehicular traffic from Connaught Circle and nearby markets.<br>
🏗️ <strong>Secondary Factors:</strong> Construction dust from ongoing CP redevelopment project.<br>
💡 <strong>Immediate Actions:</strong> Use N95 masks, avoid morning walks, keep windows closed.<br>
📋 <strong>Policy Measure:</strong> Implement odd-even scheme in Inner Circle during peak hours.`,

        "Rohini Sector 16": `🔥 <strong>Primary Cause:</strong> Open waste burning in nearby unauthorized colonies.<br>
🏭 <strong>Secondary Factors:</strong> Industrial emissions from nearby factories.<br>
💡 <strong>Immediate Actions:</strong> Report waste burning via app, use air purifiers indoors.<br>
📋 <strong>Policy Measure:</strong> Increase patrolling and fines for waste burning.`,

        "Nehru Place": `🏢 <strong>Primary Cause:</strong> Diesel generators from IT offices during power cuts.<br>
🚚 <strong>Secondary Factors:</strong> Commercial vehicle congestion.<br>
💡 <strong>Immediate Actions:</strong> Work from home if possible, carpool to office.<br>
📋 <strong>Policy Measure:</strong> Mandate DG set filters and restrict commercial vehicles.`
    };

    return `
        <div style="border-left: 4px solid var(--primary-green); padding-left: 15px;">
            <h4 style="margin-bottom: 5px; color: var(--text-dark);">
                <i class="fas fa-microchip"></i> AI Analysis: ${stationName}
            </h4>
            <div class="eco-badge">AQI: ${aqi} | ${getAQIDescription(aqi)}</div>
            
            <div style="margin-top: 15px; background: #f8fdf8; padding: 15px; border-radius: 8px; font-size: 0.9rem;">
                ${responses[stationName] || `📍 <strong>Area:</strong> ${stationName}<br>
📊 <strong>AQI:</strong> ${aqi} (${getAQIDescription(aqi)})<br>
⚠️ <strong>Health Advisory:</strong> ${aqi > 300 ? 'Avoid all outdoor activities' : aqi > 200 ? 'Limit outdoor exposure' : 'Moderate outdoor activities OK'}<br>
💡 <strong>Tip:</strong> Plant indoor air-purifying plants like aloe vera and spider plants.`}
            </div>
            
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button onclick="showPollutionComposition()" class="ai-btn ai-btn-primary">
                    <i class="fas fa-chart-pie"></i> View Composition
                </button>
            </div>
        </div>
    `;
}

window.fetchGeneralPollutionTips = async function () {
    setState({ geminiLoading: true });

    try {
        const prompt = `As an environmental AI, provide 5 specific, actionable tips for Delhi residents to reduce air pollution exposure and contribute to cleaner air. Focus on practical daily actions. Keep each tip under 15 words.`;

        const response = await callGeminiAPI(prompt);
        const formattedResponse = formatAIResponse(response);

        setState({
            aiAnalysis: `
                <div style="border-left: 4px solid var(--primary-green); padding-left: 15px;">
                    <h4 style="margin-bottom: 10px;"><i class="fas fa-lightbulb"></i> AI-Powered Pollution Reduction Tips</h4>
                    <div style="background: #f8fdf8; padding: 15px; border-radius: 8px; font-size: 0.9rem;">
                        ${formattedResponse}
                    </div>
                    <div style="margin-top: 15px; font-size: 0.9rem; color: #666;">
                        <i class="fas fa-microchip"></i> Generated by Gemini AI
                    </div>
                </div>
            `,
            geminiLoading: false
        });

        showToast('Pollution tips generated successfully!', 'success');
    } catch (error) {
        console.error('Failed to fetch tips:', error);
        setState({
            aiAnalysis: `
                <div style="border-left: 4px solid var(--primary-green); padding-left: 15px;">
                    <h4 style="margin-bottom: 10px;"><i class="fas fa-lightbulb"></i> Pollution Reduction Tips</h4>
                    <div style="background: #f8fdf8; padding: 15px; border-radius: 8px; font-size: 0.9rem;">
                        1. Use public transport or carpool to reduce vehicular emissions<br>
                        2. Avoid burning waste, especially during winter months<br>
                        3. Plant air-purifying plants like Areca Palm and Money Plant<br>
                        4. Keep windows closed during high pollution hours (6-10 AM)<br>
                        5. Report pollution violations through this dashboard
                    </div>
                </div>
            `,
            geminiLoading: false
        });
        showToast('Using local recommendations', 'info');
    }
};

// Pollution Composition Functions
window.showPollutionComposition = function () {
    if (!state.pollutionComposition) {
        state.pollutionComposition = [
            { name: 'PM2.5', value: Math.floor(Math.random() * 40) + 20, color: '#795548', description: 'Fine particulate matter from vehicles, industry' },
            { name: 'PM10', value: Math.floor(Math.random() * 50) + 25, color: '#F57C00', description: 'Coarse particles from dust, construction' },
            { name: 'NO₂', value: Math.floor(Math.random() * 30) + 15, color: '#2196F3', description: 'Nitrogen dioxide from vehicles, power plants' },
            { name: 'O₃', value: Math.floor(Math.random() * 35) + 20, color: '#9C27B0', description: 'Ground-level ozone from chemical reactions' },
            { name: 'CO', value: Math.floor(Math.random() * 20) + 5, color: '#607D8B', description: 'Carbon monoxide from incomplete combustion' },
            { name: 'SO₂', value: Math.floor(Math.random() * 15) + 5, color: '#FF5722', description: 'Sulfur dioxide from industrial processes' }
        ];
    }

    render();
};

window.showPollutantDetails = function (pollutantName) {
    const pollutant = state.pollutionComposition.find(p => p.name === pollutantName);
    if (!pollutant) return;

    state.selectedPollutant = pollutant;
    render();
};

window.fetchPollutantSpecificTips = async function (pollutantName) {
    setState({ geminiLoading: true });

    try {
        const prompt = `Provide 3 specific, actionable tips for reducing ${pollutantName} pollution in Delhi. Focus on practical steps residents can take. Keep each tip under 20 words.`;

        const response = await callGeminiAPI(prompt);

        alert(`AI Tips for ${pollutantName} Reduction:\n\n${response}`);
        showToast(`Tips for ${pollutantName} reduction generated!`, 'success');
    } catch (error) {
        console.error('Error fetching pollutant tips:', error);
        alert(`Tips for ${pollutantName} Reduction:\n\n1. Reduce vehicle usage and maintain vehicles properly\n2. Avoid burning waste and biomass\n3. Support green initiatives and tree plantation`);
        showToast('Using general tips', 'info');
    } finally {
        setState({ geminiLoading: false });
    }
};

window.shareAIInsights = function (station, aqi) {
    const text = `Air Quality Insights for ${station}: AQI ${aqi} (${getAQIDescription(aqi)}). Generated by Green Delhi AI Dashboard.`;
    if (navigator.share) {
        navigator.share({
            title: 'Pollution Insights',
            text: text,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(text);
        showToast('Insights copied to clipboard!', 'success');
    }
};

function formatAIResponse(text) {
    if (!text) return '';
    // Replace **text** with <strong>text</strong> (bold)
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Replace *text* with <em>text</em> (italic/clean)
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Replace newlines with <br> to preserve formatting
    formatted = formatted.replace(/\n/g, '<br>');
    return formatted;
}

window.generateNewsSummary = async function (headline) {
    if (!headline) return;

    // Find the current article index to update state
    const articleIndex = state.newsData.findIndex(a => a.title === headline);
    if (articleIndex === -1 && !state.readingArticle) return;

    // Update local state to show loading
    if (state.readingArticle) {
        state.readingArticle.aiSummaryLoading = true;
        render();
    }

    try {
        const prompt = `Write a short, engaging summary (30-50 words) for the news headline: "${headline}". Do not include any intro, just the summary.`;
        const response = await callGeminiAPI(prompt);
        const formattedResponse = formatAIResponse(response);

        // Update state with result
        if (state.readingArticle) {
            state.readingArticle.aiSummary = formattedResponse;
            state.readingArticle.aiSummaryLoading = false;
        }

        // Also update in the main list so it persists if re-opened
        if (articleIndex !== -1) {
            state.newsData[articleIndex].aiSummary = formattedResponse;
        }

        render();
        showToast('AI Summary generated!', 'success');

    } catch (error) {
        console.error('Failed to generate news summary:', error);
        if (state.readingArticle) {
            state.readingArticle.aiSummary = 'Could not generate summary at this time.';
            state.readingArticle.aiSummaryLoading = false;
            render();
        }
    }
};