const { corsOrigins, clientUrl } = require('./env');

let io = null;

const initSocket = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: {
      origin: [...corsOrigins, clientUrl],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join-tenant', (tenantId) => {
      if (tenantId) socket.join(`tenant:${tenantId}`);
    });
  });

  return io;
};

const getIO = () => io;

const emitActivityCreated = (tenantId, activity) => {
  if (!io || !tenantId) return;
  io.to(`tenant:${tenantId}`).emit('activity:created', activity);
};

module.exports = { initSocket, getIO, emitActivityCreated };
