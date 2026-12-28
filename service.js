const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static(path.join(__dirname, "..")));

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "..", "index.html")
    );
});

io.on("connection", (socket) => {

    console.log("Player connected:", socket.id);

    socket.on("join-game", (data) => {

        if (!data || !data.gameId || !data.playerName) {
            return;
        }

        const gameId = String(data.gameId).trim();
        const playerName = String(data.playerName)
            .trim()
            .slice(0, 30);

        if (!gameId || !playerName) return;

        socket.join(gameId);

        socket.data.gameId = gameId;
        socket.data.playerName = playerName;

        console.log(playerName + " joined " + gameId);

        socket.to(gameId).emit("player-joined", {
            playerName: playerName
        });
    });

    socket.on("send-message", (message) => {

        const gameId = socket.data.gameId;
        const playerName = socket.data.playerName;

        if (!gameId || !playerName) return;
        if (typeof message !== "string") return;

        message = message.trim();

        if (!message || message.length > 500) return;

        io.to(gameId).emit("receive-message", {
            playerName: playerName,
            message: message,
            time: new Date().toLocaleTimeString()
        });

        console.log(playerName + ": " + message);
    });

    socket.on("disconnect", () => {
        console.log("Player disconnected:", socket.id);
    });

});

server.listen(3001, () => {
    console.log("ChessX chat server running on port 3001!");
    console.log("Open http://localhost:3001");
});