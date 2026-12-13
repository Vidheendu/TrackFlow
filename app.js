
const express = require('express');
const path = require('path');
const http = require('http');
const socketio = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve CSS and JavaScript
app.use(express.static(path.join(__dirname, 'public')));

// Store connected devices
const connectedUsers = new Set();

// Home page
app.get('/', (req, res) => {
    res.render('index');
});

// Socket.IO connection
io.on('connection', (socket) => {

    console.log('User connected:', socket.id);

    connectedUsers.add(socket.id);

    // Send connected device count to everyone
    io.emit('device-count', connectedUsers.size);

    // Receive GPS location
    socket.on('send-location', (data) => {

        if (
            !data ||
            !Number.isFinite(data.latitude) ||
            !Number.isFinite(data.longitude) ||
            data.latitude < -90 ||
            data.latitude > 90 ||
            data.longitude < -180 ||
            data.longitude > 180
        ) {
            return;
        }

        console.log('Location received:', socket.id, data);

        // Broadcast location to all connected devices
        io.emit('receive-location', {
            id: socket.id,
            latitude: data.latitude,
            longitude: data.longitude
        });

    });

    // Handle disconnected devices
    socket.on('disconnect', () => {

        console.log('User disconnected:', socket.id);

        connectedUsers.delete(socket.id);

        io.emit('user-disconnected', socket.id);

        // Update device count
        io.emit('device-count', connectedUsers.size);

    });

});

// Start server
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
