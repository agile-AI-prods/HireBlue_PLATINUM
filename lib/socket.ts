import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: SocketIOServer | null = null;

export const initializeSocket = (httpServer: HttpServer) => {
  if (io) return io;

  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
      methods: ["GET", "POST"]
    },
    path: '/api/socket.io'
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join user to their personal room for notifications
    socket.on('join-user-room', (userId: string) => {
      socket.join(`user-${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    // Join conversation room for messaging
    socket.on('join-conversation', (conversationId: string) => {
      socket.join(`conversation-${conversationId}`);
      console.log(`User joined conversation: ${conversationId}`);
    });

    // Leave conversation room
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(`conversation-${conversationId}`);
      console.log(`User left conversation: ${conversationId}`);
    });

    // Handle sending messages
    socket.on('send-message', (data: {
      conversationId: string;
      message: string;
      senderId: string;
      senderName: string;
      senderType: 'candidate' | 'employer' | 'recruiter';
      timestamp: string;
    }) => {
      // Broadcast to all users in the conversation
      socket.to(`conversation-${data.conversationId}`).emit('new-message', {
        id: `msg_${Date.now()}`,
        ...data
      });

      console.log(`Message sent in conversation ${data.conversationId}`);
    });

    // Handle typing indicators
    socket.on('typing-start', (data: { conversationId: string; userName: string }) => {
      socket.to(`conversation-${data.conversationId}`).emit('user-typing', data);
    });

    socket.on('typing-stop', (data: { conversationId: string; userName: string }) => {
      socket.to(`conversation-${data.conversationId}`).emit('user-stopped-typing', data);
    });

    // Handle message read receipts
    socket.on('message-read', (data: { messageId: string; conversationId: string; userId: string }) => {
      socket.to(`conversation-${data.conversationId}`).emit('message-read-receipt', data);
    });

    // Handle online status
    socket.on('update-online-status', (userId: string) => {
      socket.broadcast.emit('user-online', { userId, online: true });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      // You could emit offline status here if you track which user this socket belonged to
    });
  });

  return io;
};

export const getSocket = (): SocketIOServer | null => {
  return io;
};

// Helper functions to emit events from server-side
export const emitToUser = (userId: string, event: string, data: any) => {
  if (io) {
    io.to(`user-${userId}`).emit(event, data);
  }
};

export const emitToConversation = (conversationId: string, event: string, data: any) => {
  if (io) {
    io.to(`conversation-${conversationId}`).emit(event, data);
  }
};

export const emitNotification = (userId: string, notification: {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  actionUrl?: string;
  actionLabel?: string;
}) => {
  if (io) {
    io.to(`user-${userId}`).emit('notification', notification);
  }
};
