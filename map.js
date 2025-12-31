// Map functions
let map;

function initMap() {
    if (!document.getElementById('map')) return;
    
    if (map) map.remove();

    map = L.map('map').setView(state.delhiCenter, CONFIG.DEFAULT_MAP_ZOOM);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap, © CartoDB'
    }).addTo(map);

    // Delhi bounds rectangle
    const delhiBounds = [
        [CONFIG.DELHI_BOUNDS.south, CONFIG.DELHI_BOUNDS.west],
        [CONFIG.DELHI_BOUNDS.north, CONFIG.DELHI_BOUNDS.east]
    ];
    L.rectangle(delhiBounds, {
        color: "var(--primary-green)",
        weight: 2,
        fillOpacity: 0.05
    }).addTo(map);

    // Add pollution markers
    state.pollutionData.forEach(station => {
        if (!station.lat || !station.lon) return;

        const aqi = Number(station.aqi);
        const color = getAQIColor(aqi);

        const icon = L.divIcon({
            className: 'custom-marker',
            html: `
                <div style="
                    width: 40px;
                    height: 40px;
                    background: ${color};
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: bold;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    pointer-events: auto;
                " onmouseover="this.style.transform='scale(1.1)'; this.style.zIndex='1000';" 
                 onmouseout="this.style.transform='scale(1)'; this.style.zIndex='auto';">
                    ${aqi}
                </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 20]
        });

        const marker = L.marker([station.lat, station.lon], {
            icon,
            bubblingMouseEvents: false
        }).addTo(map);

        const popupContent = `
            <div style="padding: 15px; min-width: 250px; font-family: 'Poppins', sans-serif;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                    <div style="width: 20px; height: 20px; background: ${color}; border-radius: 50%;"></div>
                    <h3 style="margin: 0; font-size: 1.1rem;">${station.station.name}</h3>
                </div>
                
                <div style="background: #f8fdf8; padding: 10px; border-radius: 8px; margin-bottom: 15px;">
                    <div style="font-size: 2rem; font-weight: bold; color: ${color}; text-align: center;">
                        AQI: ${aqi}
                    </div>
                    <div style="text-align: center; color: #666; font-size: 0.9rem;">
                        ${getAQIDescription(aqi)}
                    </div>
                </div>
                
                ${station.components ? `
                    <div style="font-size: 0.85rem; color: #666; margin-bottom: 15px;">
                        <strong>Pollutants:</strong><br>
                        PM2.5: ${station.components.pm25 || 'N/A'} | 
                        NO₂: ${station.components.no2 || 'N/A'} | 
                        O₃: ${station.components.o3 || 'N/A'}
                    </div>
                ` : ''}
                
                <button class="map-button" onclick="
                    window.fetchGeminiAnalysis('${station.station.name}', ${aqi}, [${station.lat}, ${station.lon}]);
                    if(window.map) window.map.closePopup();
                " 
                        style="
                            width: 100%;
                            padding: 12px;
                            background: ${color};
                            color: white;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                            font-weight: 600;
                            transition: all 0.3s ease;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 8px;
                            font-family: 'Poppins', sans-serif;
                            pointer-events: auto;
                        "
                        onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.2)';"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none';">
                    <i class="fas fa-microchip"></i>
                    Get AI Analysis & Tips
                </button>
                
                <div style="margin-top: 10px; text-align: center;">
                    <small style="color: #888;">
                        <i class="fas fa-info-circle"></i>
                        Personalized pollution reduction advice
                    </small>
                </div>
            </div>
        `;

        const popup = L.popup({
            closeButton: true,
            autoClose: false,
            closeOnEscapeKey: true,
            className: 'leaflet-popup-custom'
        }).setContent(popupContent);

        marker.bindPopup(popup);

        marker.on('click', function (e) {
            this.openPopup();
            e.originalEvent.preventDefault();
            e.originalEvent.stopPropagation();
        });

        marker.on('mouseover', function () {
            this.openPopup();
        });

        marker.on('mouseout', function () {
            setTimeout(() => {
                const popupNode = this.getPopup().getElement();
                if (popupNode && !popupNode.matches(':hover')) {
                    this.closePopup();
                }
            }, 100);
        });
    });
}