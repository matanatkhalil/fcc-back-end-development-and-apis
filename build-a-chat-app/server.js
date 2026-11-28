import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

// Create the HTTP server
const server = http.createServer((req, res) => {
  fs.readFile('./public/index.html', (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('Error loading index.html');
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
});

// Create the WebSocket server
const wss = new WebSocketServer({ server });

// Helper function to broadcast messages to all connected clients
function broadcast(message) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(message));
    }
  });
}

// Listen for new connections
wss.on('connection', (socket, req) => {

  // Get the username from the URL
  const username = new URL(req.url, 'http://localhost')
    .searchParams.get('username');

  // Broadcast the join notification
  broadcast({
    type: 'system',
    text: `${username} joined`
  });

  // Listen for incoming messages
  socket.on('message', (data) => {
    const { username, text } = JSON.parse(data);

    broadcast({
      type: 'chat',
      username,
      text
    });
  });

  // Listen for disconnections
  socket.on('close', () => {
    broadcast({
      type: 'system',
      text: `${username} left`
    });
  });
});

// Start the server
server.listen(PORT, () => {
  console.log(`Chat server running at http://localhost:${PORT}`);
});
