import { io } from 'socket.io-client';

const URL = '/';

let socket = null;

export const connectSocket = () => {
  if (socket?.connected) return socket;
  socket = io(URL, {
    transports: ['websocket', 'polling'],
  });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default { connectSocket, getSocket, disconnectSocket };
