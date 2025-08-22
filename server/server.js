// server.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // frontend
    methods: ["GET", "POST"]
  }
});

const rooms = ["Voleibol", "Elden Ring", "Portal Zacarias"];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", ({ username, room }) => {
    if (!rooms.includes(room)) {
      socket.emit("errorMessage", "Essa sala não existe!");
      return;
    }

    socket.join(room);
    socket.data.username = username;

    console.log(`${username} entrou na sala: ${room}`);
    io.to(room).emit("chatMessage", {
      username: "Sistema",
      text: `${username} entrou no chat de ${room}`
    });
  });

  socket.on("sendMessage", ({ room, text }) => {
    if (!socket.data.username) return;
    io.to(room).emit("chatMessage", {
      username: socket.data.username,
      text
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});
