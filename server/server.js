const app = require('./app');
const http = require('http');
const connectDB = require('./database/connection');
const { port } = require('./config/env');
const { startEmailScheduler } = require('./jobs/emailScheduler');
const { initSocket } = require('./config/socket');

connectDB();

const server = http.createServer(app);
initSocket(server);

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log('Socket.IO ready for realtime activity updates');
  startEmailScheduler();
});
