import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

export default function ChatApp() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on("chatMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("errorMessage", (msg) => {
      alert(msg);
    });

    return () => {
      socket.off("chatMessage");
      socket.off("errorMessage");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinRoom = (selectedRoom) => {
    if (!username.trim()) {
      alert("Por favor, digite seu nome!");
      return;
    }
    setRoom(selectedRoom);
    socket.emit("joinRoom", { username, room: selectedRoom });
    setJoined(true);
    setMessages([]); // Limpa mensagens antigas ao entrar em nova sala
  };

  const sendMessage = () => {
    if (text.trim()) {
      socket.emit("sendMessage", { room, text });
      setText("");
    }
  };

  const leaveRoom = () => {
    setJoined(false);
    setRoom("");
    setMessages([]);
  };

  if (!joined) {
    return (
      <div style={containerStyle}>
        <h1>Bem-vindo ao Chat</h1>
        <input
          type="text"
          placeholder="Seu nome..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={inputStyle}
        />
        <p>Escolha uma sala:</p>
        <div style={{ display: "flex", gap: "10px" }}>
          <button style={buttonStyle} onClick={() => joinRoom("Voleibol")}>🏐 Voleibol</button>
          <button style={buttonStyle} onClick={() => joinRoom("Elden Ring")}>⚔️ Elden Ring</button>
          <button style={buttonStyle} onClick={() => joinRoom("Portal Zacarias")}>🤣 Portal Zacarias</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "600px", margin: "20px auto", fontFamily: "sans-serif" }}>
      <h2 style={{ textAlign: "center" }}>Sala: {room}</h2>

      <div style={chatBoxStyle}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              margin: "5px 0",
              padding: "5px 10px",
              borderRadius: "10px",
              backgroundColor: msg.username === "Sistema" ? "#f0f0f0" : "#d0f0ff",
              color: msg.username === "Sistema" ? "#555" : "#000",
              alignSelf: msg.username === username ? "flex-end" : "flex-start",
              maxWidth: "80%"
            }}
          >
            <b>{msg.username}:</b> {msg.text}
          </div>
        ))}
        <div ref={messagesEndRef}></div>
      </div>

      <div style={{ display: "flex", marginTop: "10px", gap: "10px" }}>
        <input
          type="text"
          placeholder="Digite sua mensagem..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          style={{ flex: 1, padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <button onClick={sendMessage} style={sendButtonStyle}>Enviar</button>
        <button onClick={leaveRoom} style={leaveButtonStyle}>Voltar</button>
      </div>
    </div>
  );
}

// ====== Styles ======
const containerStyle = {
  display: "flex", flexDirection: "column", alignItems: "center",
  justifyContent: "center", height: "100vh", fontFamily: "sans-serif",
  backgroundColor: "#f5f5f5"
};

const inputStyle = {
  padding: "10px", width: "250px", marginBottom: "20px",
  borderRadius: "5px", border: "1px solid #ccc"
};

const buttonStyle = {
  padding: "10px 20px",
  borderRadius: "5px",
  border: "none",
  backgroundColor: "#007bff",
  color: "#fff",
  cursor: "pointer"
};

const chatBoxStyle = {
  border: "1px solid #ccc",
  borderRadius: "8px",
  height: "400px",
  overflowY: "auto",
  padding: "10px",
  backgroundColor: "#fff",
  boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
};

const sendButtonStyle = {
  padding: "10px 20px",
  borderRadius: "5px",
  border: "none",
  backgroundColor: "#007bff",
  color: "#fff",
  cursor: "pointer"
};

const leaveButtonStyle = {
  padding: "10px 20px",
  borderRadius: "5px",
  border: "none",
  backgroundColor: "#dc3545",
  color: "#fff",
  cursor: "pointer"
};
