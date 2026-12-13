
const socket = io();

// ===================================
// 1. MAP INITIALIZATION
// ===================================

const map = L.map('map', {
    zoomControl: false
}).setView([20.5937, 78.9629], 5);

L.control.zoom({ position: 'topright' }).addTo(map);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

// ===================================
// 2. DEVICE DATA
// ===================================

const markers = {};
const trails = {};
const routePoints = {};

let firstLocationReceived = false;
let selectedRouteId = null;

// ===================================
// 3. HTML ELEMENTS
// ===================================

const liveBtn = document.getElementById('live-btn');
const locationsBtn = document.getElementById('locations-btn');
const historyBtn = document.getElementById('history-btn');

const pageTitle = document.getElementById('page-title');
const pageDescription = document.getElementById('page-description');
const mapTitle = document.getElementById('map-title');
const mapSubtitle = document.getElementById('map-subtitle');

const routeControls = document.getElementById('route-controls');
const routeDevice = document.getElementById('route-device');
const showRouteBtn = document.getElementById('show-route-btn');
const routeInfo = document.getElementById('route-info');

// ===================================
// 4. CUSTOM MARKER
// ===================================

function createUserIcon() {
    return L.divIcon({
        className: 'custom-user-icon',
        html: `
            <div class="user-marker">
                <div class="user-marker-dot"></div>
            </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });
}

// ===================================
// 5. CONNECTED DEVICE COUNT
// ===================================

socket.on('device-count', (count) => {
    document.getElementById('user-count').textContent = count;
});

// ===================================
// 6. NAVIGATION
// ===================================

function setActiveButton(button) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    button.classList.add('active');
}

function showLiveTracking() {
    setActiveButton(liveBtn);

    pageTitle.textContent = 'Live Tracking';
    pageDescription.textContent = 'Monitor connected devices in real time.';
    mapTitle.textContent = 'Live Map';
    mapSubtitle.textContent = 'Real-time locations';

    routeControls.style.display = 'none';

    if (Object.keys(markers).length > 0) {
        fitAllLocations();
    }
}

function showLocations() {
    setActiveButton(locationsBtn);

    pageTitle.textContent = 'Device Locations';
    pageDescription.textContent = 'View the latest locations of connected devices.';
    mapTitle.textContent = 'All Device Locations';
    mapSubtitle.textContent = 'Current GPS positions';

    routeControls.style.display = 'none';

    fitAllLocations();

    if (Object.keys(markers).length === 0) {
        alert('No device locations available yet. Please allow GPS access.');
    }
}

function showRouteHistory() {
    setActiveButton(historyBtn);

    pageTitle.textContent = 'Route History';
    pageDescription.textContent = 'View recorded movement paths of devices.';
    mapTitle.textContent = 'Device Route History';
    mapSubtitle.textContent = 'Recorded GPS movement';

    routeControls.style.display = 'flex';

    updateRouteDropdown();

    if (routeDevice.value) {
        displaySelectedRoute();
    } else {
        routeInfo.textContent = 'No route recorded yet. Move a device to record its route.';
    }
}

liveBtn.addEventListener('click', showLiveTracking);
locationsBtn.addEventListener('click', showLocations);
historyBtn.addEventListener('click', showRouteHistory);

// ===================================
// 7. FIT ALL DEVICE LOCATIONS
// ===================================

function fitAllLocations() {
    const deviceMarkers = Object.values(markers);

    if (deviceMarkers.length === 0) return;

    const group = L.featureGroup(deviceMarkers);
    map.fitBounds(group.getBounds().pad(0.2), {
        maxZoom: 16
    });
}

// ===================================
// 8. DEVICE SIDEBAR
// ===================================

function updateDashboard() {
    const userList = document.getElementById('user-list');
    const userIds = Object.keys(markers);

    if (userIds.length === 0) {
        userList.innerHTML = `
            <div class="empty-state">
                Waiting for GPS locations...
            </div>
        `;
        return;
    }

    userList.innerHTML = userIds.map((id, index) => `
        <div class="device-item"
             style="
                padding: 12px;
                margin-bottom: 8px;
                background: #F0F7FF;
                border: 1px solid #DCEBFA;
                border-radius: 9px;
                font-size: 11px;
                cursor: pointer;
                color: #334155;
             "
             data-device-id="${id}">

            <div style="
                display: flex;
                justify-content: space-between;
                margin-bottom: 7px;
            ">
                <strong>Device ${index + 1}</strong>
                <span style="color:#16A34A;">● Online</span>
            </div>

            <small style="color:#64748B;">
                ID: ${id.slice(0, 8)}
            </small>
        </div>
    `).join('');

    document.querySelectorAll('.device-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.deviceId;

            if (markers[id]) {
                map.setView(markers[id].getLatLng(), 17);
                markers[id].openPopup();
            }
        });
    });
}

// ===================================
// 9. ROUTE HISTORY DROPDOWN
// ===================================

function updateRouteDropdown() {
    const previousValue = routeDevice.value;
    const deviceIds = Object.keys(routePoints);

    routeDevice.innerHTML = '';

    if (deviceIds.length === 0) {
        routeDevice.innerHTML = '<option value="">No route available</option>';
        return;
    }

    deviceIds.forEach((id, index) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = `Device ${index + 1} (${id.slice(0, 8)})`;
        routeDevice.appendChild(option);
    });

    if (deviceIds.includes(previousValue)) {
        routeDevice.value = previousValue;
    } else {
        routeDevice.value = deviceIds[0];
    }
}

// ===================================
// 10. DISPLAY SELECTED ROUTE
// ===================================

function displaySelectedRoute() {
    const id = routeDevice.value;

    if (!id || !routePoints[id] || routePoints[id].length === 0) {
        routeInfo.textContent = 'No route points available.';
        return;
    }

    selectedRouteId = id;

    const points = routePoints[id];
    const route = trails[id];

    if (route) {
        map.fitBounds(route.getBounds().pad(0.2), {
            maxZoom: 17
        });
    } else if (markers[id]) {
        map.setView(markers[id].getLatLng(), 17);
    }

    routeInfo.textContent = `${points.length} GPS location(s) recorded.`;

    if (markers[id]) {
        markers[id].openPopup();
    }
}

showRouteBtn.addEventListener('click', displaySelectedRoute);

routeDevice.addEventListener('change', displaySelectedRoute);

// ===================================
// 11. SEND LIVE GPS LOCATION
// ===================================

if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
        (position) => {
            socket.emit('send-location', {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            });
        },
        (error) => {
            console.error('GPS Error:', error.message);
            alert('Unable to access your location. Please allow location permission.');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 2000
        }
    );
} else {
    alert('Your browser does not support GPS location.');
}

// ===================================
// 12. RECEIVE LIVE LOCATIONS
// ===================================

socket.on('receive-location', (data) => {
    const { id, latitude, longitude } = data;

    const position = [latitude, longitude];

    // Save route history
    if (!routePoints[id]) {
        routePoints[id] = [];
    }

    routePoints[id].push(position);

    // Create new device marker
    if (!markers[id]) {
        markers[id] = L.marker(position, {
            icon: createUserIcon()
        }).addTo(map);

        markers[id].bindPopup(`
            <b>Live Device</b><br>
            Device ID: ${id.slice(0, 8)}<br>
            Latitude: ${latitude.toFixed(6)}<br>
            Longitude: ${longitude.toFixed(6)}
        `);

        trails[id] = L.polyline([position], {
            color: '#2563eb',
            weight: 5,
            opacity: 0.85
        }).addTo(map);

    } else {
        markers[id].setLatLng(position);

        markers[id].setPopupContent(`
            <b>Live Device</b><br>
            Device ID: ${id.slice(0, 8)}<br>
            Latitude: ${latitude.toFixed(6)}<br>
            Longitude: ${longitude.toFixed(6)}
        `);

        trails[id].addLatLng(position);
    }

    if (!firstLocationReceived) {
        map.setView(position, 16);
        firstLocationReceived = true;
    }

    updateDashboard();

    if (routeControls.style.display !== 'none') {
        updateRouteDropdown();

        if (selectedRouteId === id) {
            routeInfo.textContent = `${routePoints[id].length} GPS location(s) recorded.`;
        }
    }
});

// ===================================
// 13. HANDLE DISCONNECTED DEVICES
// ===================================

socket.on('user-disconnected', (id) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }

    // Keep recorded route points and trail for history.
    updateDashboard();
    updateRouteDropdown();
});

// ===================================
// 14. SOCKET CONNECTION
// ===================================

socket.on('connect', () => {
    console.log('Connected to server:', socket.id);
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
});
