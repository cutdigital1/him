const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configure CORS for Socket.IO
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Store active users and messages
let activeUsers = new Map();
let messageHistory = [];

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle user joining
  socket.on('join_chat', (username) => {
    activeUsers.set(socket.id, username);
    console.log(`${username} joined the chat`);

    // Send welcome message
    const welcomeMessage = {
      id: Date.now(),
      username: 'HIM_Bot',
      message: `Welcome to the HIM public chatroom, ${username}!`,
      timestamp: new Date(),
      type: 'system'
    };

    // Send recent message history
    socket.emit('message_history', messageHistory.slice(-20)); // Last 20 messages
    socket.emit('message', welcomeMessage);

    // Broadcast user joined message
    const joinMessage = {
      id: Date.now() + 1,
      username: 'HIM_Bot',
      message: `${username} has entered the chatroom`,
      timestamp: new Date(),
      type: 'system'
    };

    socket.broadcast.emit('message', joinMessage);
    messageHistory.push(joinMessage);

    // Send updated user count
    io.emit('user_count', activeUsers.size);
  });

  // Handle incoming messages
  socket.on('send_message', (data) => {
    const username = activeUsers.get(socket.id);
    if (!username) return;

    const message = {
      id: Date.now(),
      username: username,
      message: data.message,
      timestamp: new Date(),
      type: 'user'
    };

    // Store message in history (keep last 100 messages)
    messageHistory.push(message);
    if (messageHistory.length > 100) {
      messageHistory = messageHistory.slice(-100);
    }

    // Broadcast message to all connected clients
    io.emit('message', message);
  });

  // Handle typing indicators
  socket.on('typing_start', () => {
    const username = activeUsers.get(socket.id);
    if (username) {
      socket.broadcast.emit('user_typing', { username, isTyping: true });
    }
  });

  socket.on('typing_stop', () => {
    const username = activeUsers.get(socket.id);
    if (username) {
      socket.broadcast.emit('user_typing', { username, isTyping: false });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const username = activeUsers.get(socket.id);
    if (username) {
      console.log(`${username} disconnected`);
      activeUsers.delete(socket.id);

      // Broadcast user left message
      const leaveMessage = {
        id: Date.now(),
        username: 'HIM_Bot',
        message: `${username} has left the chatroom`,
        timestamp: new Date(),
        type: 'system'
      };

      socket.broadcast.emit('message', leaveMessage);
      messageHistory.push(leaveMessage);

      // Send updated user count
      io.emit('user_count', activeUsers.size);
    }
  });
});

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    activeUsers: activeUsers.size,
    uptime: process.uptime()
  });
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 HIM Chat Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready for connections`);
});
