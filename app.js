const express = require('express');
const { Server } = require('socket.io');
const { Chess } = require('chess.js');
const path = require('path');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const chess = new Chess();
let player = {};

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Serve index.ejs
app.get('/', (req, res) => {
    res.render('index');
});

// Socket.IO
io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Assign player roles
    if (!player.white) {
        player.white = socket.id;
        socket.emit('playerRole', 'white');
    } else if (!player.black) {
        player.black = socket.id;
        socket.emit('playerRole', 'black');
    } else {
        socket.emit('spectatorRole');
    }

    // Handle disconnect
    socket.on("disconnect", () => {
        console.log("Disconnected:", socket.id);
        if (socket.id === player.white) delete player.white;
        else if (socket.id === player.black) delete player.black;
    });

    // Handle moves
    socket.on("move", (move) => {
        try {
            if (chess.turn() === "w" && socket.id !== player.white) return;
            if (chess.turn() === "b" && socket.id !== player.black) return;

            const result = chess.move(move);
            if (result) {
                io.emit('move', move);
                io.emit('boardState', chess.fen());
            }
        } catch (error) {
            console.log(error);
        }
    });
});

server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
