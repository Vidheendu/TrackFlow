
const socket = io();

// ===================================
// 1. MAP INITIALIZATION
// ===================================

const map = L.map('map', {
    zoomControl: false
}).setView([20.5937, 78.9629], 5);

L.control.zoom({
    position: 'topright'
}).addTo(map);

// OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);


// ===================================
// 2. STORE DEVICE INFORMATION
// ===================================

const markers = {};
const trails = {};

let firstLocationReceived = false;


// ===================================
// 3. CUSTOM GPS MARKER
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
// 4. UPDATE CONNECTED DEVICE COUNT
// ===================================

socket.on('device-count', (count) => {

    const countElement = document.getElementById('user-count');

    if (countElement) {
        countElement.textContent = count;
    }

});


// ===================================
// 5. UPDATE DEVICE SIDEBAR
// ===================================

function updateDashboard() {

    const userList = document.getElementById('user-list');

    if (!userList) return;

    const userIds = Object.keys(markers);

    if (userIds.length === 0) {

        userList.innerHTML = `
            <div class="empty-state">
                Waiting for GPS locations...
            </div>
        `;

        return;
    }

    userList.innerHTML = userIds.map((id, index) => {

        return `
            <div class="device-item" 
                 style="
                    padding: 12px;
                    margin-bottom: 8px;
                    background: #192438;
                    border-radius: 9px;
                    font-size: 11px;
                    cursor: pointer;
                 "
                 data-device-id="${id}">

                <div style="
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 7px;
                ">
                    <strong>Device ${index + 1}</strong>

                    <span style="color:#4ade80;">
                        ● Online
                    </span>
                </div>

                <small style="color:#8492a8;">
                    ID: ${id.slice(0, 8)}
                </small>

            </div>
        `;

    }).join('');

    // Click a device to view its location
    document.querySelectorAll('.device-item').forEach(item => {

        item.addEventListener('click', () => {

            const id = item.dataset.deviceId;

            if (markers[id]) {

                map.setView(
                    markers[id].getLatLng(),
                    17
                );

                markers[id].openPopup();

            }

        });

    });

}


// ===================================
// 6. SEND LIVE GPS LOCATION
// ===================================

if (navigator.geolocation) {

    navigator.geolocation.watchPosition(

        (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            socket.emit('send-location', {
                latitude,
                longitude
            });

        },

        (error) => {

            console.error(
                'GPS Error:',
                error.message
            );

        },

        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 2000
        }

    );

} else {

    console.error('Geolocation is not supported.');

}


// ===================================
// 7. RECEIVE LIVE LOCATIONS
// ===================================

socket.on('receive-location', (data) => {

    const { id, latitude, longitude } = data;

    const position = [latitude, longitude];

    // Create marker for new device
    if (!markers[id]) {

        markers[id] = L.marker(position, {
            icon: createUserIcon()
        }).addTo(map);

        // Location popup
        markers[id].bindPopup(`
            <b>Live Device</b><br>
            Device ID: ${id.slice(0, 8)}<br>
            Latitude: ${latitude.toFixed(6)}<br>
            Longitude: ${longitude.toFixed(6)}
        `);

        // Create movement trail
        trails[id] = L.polyline([position], {
            color: '#2563eb',
            weight: 4,
            opacity: 0.8
        }).addTo(map);

    } else {

        // Update existing marker
        markers[id].setLatLng(position);

        // Update popup
        markers[id].setPopupContent(`
            <b>Live Device</b><br>
            Device ID: ${id.slice(0, 8)}<br>
            Latitude: ${latitude.toFixed(6)}<br>
            Longitude: ${longitude.toFixed(6)}
        `);

        // Update movement trail
        trails[id].addLatLng(position);

    }

    // Center map only once
    if (!firstLocationReceived) {

        map.setView(position, 16);

        firstLocationReceived = true;

    }

    // Refresh sidebar
    updateDashboard();

});


// ===================================
// 8. REMOVE DISCONNECTED DEVICES
// ===================================

socket.on('user-disconnected', (id) => {

    if (markers[id]) {

        map.removeLayer(markers[id]);

        delete markers[id];

    }

    if (trails[id]) {

        map.removeLayer(trails[id]);

        delete trails[id];

    }

    updateDashboard();

});


// ===================================
// 9. SOCKET CONNECTION STATUS
// ===================================

socket.on('connect', () => {

    console.log('Connected to server:', socket.id);

});

socket.on('disconnect', () => {

    console.log('Disconnected from server');

});
