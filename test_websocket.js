const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:8080/ws');

ws.on('open', function open() {
  console.log('Connected to SecurityAgent');

  // Send a test message
  const testMessage = {
    type: 'chat_message',
    content: 'What is our security status?'
  };

  console.log('Sending test message:', testMessage);
  ws.send(JSON.stringify(testMessage));
});

ws.on('message', function message(data) {
  console.log('Received:', data.toString());
});

ws.on('error', function error(err) {
  console.error('WebSocket error:', err);
});

ws.on('close', function close() {
  console.log('WebSocket connection closed');
});

// Close after 10 seconds
setTimeout(() => {
  ws.close();
}, 10000);