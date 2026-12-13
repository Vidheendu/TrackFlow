# TrackFlow – Real-Time GPS Tracking System

TrackFlow is a real-time GPS tracking web application that allows users to share and monitor live device locations on an interactive map. It uses browser geolocation and WebSockets to display connected devices and their movements in real time.

## Features

- **Live GPS Tracking:** Tracks device locations using browser geolocation.
- **Real-Time Updates:** Uses Socket.IO to instantly share location updates.
- **Interactive Map:** Displays device locations and movement paths using Leaflet and OpenStreetMap.
- **Connected Devices:** Shows the number of currently connected devices.
- **Device Management:** Displays active devices and their online status.
- **Location Trails:** Visualizes the movement history of devices during a session.
- **Responsive Dashboard:** Clean interface with a light blue and light red color theme.

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML, CSS, JavaScript | Frontend |
| Node.js | Runtime environment |
| Express.js | Backend framework |
| Socket.IO | Real-time communication |
| EJS | Server-side rendering |
| Leaflet.js | Interactive maps |
| OpenStreetMap | Map data |

## Project Structure

```text
TrackFlow/
├── app.js
├── package.json
├── public/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
└── views/
    └── index.ejs
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/TrackFlow.git
```

### 2. Navigate to the project folder

```bash
cd TrackFlow
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the application

```bash
node app.js
```

### 5. Open in your browser

Visit:

```text
http://localhost:3000
```

## How It Works

1. Open TrackFlow in a browser and allow location access.
2. The browser collects GPS coordinates using the Geolocation API.
3. Socket.IO sends location data to the server.
4. The server broadcasts updates to connected clients.
5. Leaflet displays live device locations and movement trails on the map.

To test multiple devices, open the application on separate browsers or devices.

## Requirements

- Node.js and npm
- Modern web browser
- Internet connection for map tiles
- Location permission enabled
- HTTPS for geolocation when accessing the app outside localhost

## Future Improvements

- User authentication and device management.
- Location history and route playback.
- Custom device names.
- Tracking notifications and alerts.
- Database integration for storing location history.

## License

This project is licensed under the MIT License.

---

**TrackFlow** – Track locations. Monitor movement. Stay connected.
