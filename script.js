const socket = io("http://localhost:3001");

const playerName = prompt("Enter your name") || "Player 1";

socket.emit("join-game", {
    gameId: "chess-room-1",
    playerName: playerName
});

function sendMessage() {

    const input = document.getElementById("messageInput");

    const message = input.value.trim();

    if (!message) return;

    socket.emit("send-message", message);

    input.value = "";
}

socket.on("receive-message", (data) => {

    const bubble = document.createElement("div");

    bubble.className = "message received";

    bubble.textContent =
        data.playerName + ": " + data.message;

    messages.appendChild(bubble);

    messages.scrollTop = messages.scrollHeight;
});

document.getElementById("messageInput")
.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});