const jwt = require('jsonwebtoken');
const { User, Room, Message, Conversation, ConversationParticipant, MessageReadReceipt } = require('../models');

const userSockets = new Map(); // Map of userId -> socketId

const initializeSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.userId}`);

    userSockets.set(socket.userId, socket.id);

    // Update user status to online
    await User.update({ status: 'online', lastSeen: new Date() }, {
      where: { id: socket.userId },
    });

    // Emit user online event
    io.emit('user-online', { userId: socket.userId });

    // ==================== ROOM EVENTS ====================
    socket.on('join-room', async (data) => {
      const { roomId } = data;
      socket.join(`room-${roomId}`);
      
      // Get room members
      const room = await Room.findByPk(roomId, {
        include: [
          {
            model: User,
            as: 'members',
            attributes: ['id', 'username', 'status'],
            through: { attributes: [] },
          },
        ],
      });

      io.to(`room-${roomId}`).emit('user-joined-room', {
        userId: socket.userId,
        roomId,
        members: room.members,
      });
    });

    socket.on('leave-room', (data) => {
      const { roomId } = data;
      socket.leave(`room-${roomId}`);

      io.to(`room-${roomId}`).emit('user-left-room', {
        userId: socket.userId,
        roomId,
      });
    });

    // ==================== MESSAGE EVENTS ====================
    socket.on('send-message', async (data) => {
      const { content, roomId, conversationId } = data;

      try {
        const message = await Message.create({
          content,
          senderId: socket.userId,
          roomId: roomId || null,
          conversationId: conversationId || null,
        });

        const fullMessage = await Message.findByPk(message.id, {
          include: [
            {
              model: User,
              as: 'sender',
              attributes: ['id', 'username', 'avatar'],
            },
          ],
        });

        if (roomId) {
          io.to(`room-${roomId}`).emit('new-message', fullMessage);
        } else if (conversationId) {
          io.to(`conversation-${conversationId}`).emit('new-message', fullMessage);
        }
      } catch (error) {
        socket.emit('message-error', { message: error.message });
      }
    });

    socket.on('edit-message', async (data) => {
      const { messageId, content } = data;

      try {
        const message = await Message.findByPk(messageId);

        if (!message || message.senderId !== socket.userId) {
          return socket.emit('message-error', { message: 'Unauthorized' });
        }

        message.content = content;
        message.isEdited = true;
        message.editedAt = new Date();
        await message.save();

        const updatedMessage = await Message.findByPk(messageId, {
          include: [
            {
              model: User,
              as: 'sender',
              attributes: ['id', 'username', 'avatar'],
            },
          ],
        });

        if (message.roomId) {
          io.to(`room-${message.roomId}`).emit('message-edited', updatedMessage);
        } else if (message.conversationId) {
          io.to(`conversation-${message.conversationId}`).emit('message-edited', updatedMessage);
        }
      } catch (error) {
        socket.emit('message-error', { message: error.message });
      }
    });

    socket.on('delete-message', async (data) => {
      const { messageId } = data;

      try {
        const message = await Message.findByPk(messageId);

        if (!message || message.senderId !== socket.userId) {
          return socket.emit('message-error', { message: 'Unauthorized' });
        }

        const roomId = message.roomId;
        const conversationId = message.conversationId;

        await message.destroy();

        if (roomId) {
          io.to(`room-${roomId}`).emit('message-deleted', { messageId });
        } else if (conversationId) {
          io.to(`conversation-${conversationId}`).emit('message-deleted', { messageId });
        }
      } catch (error) {
        socket.emit('message-error', { message: error.message });
      }
    });

    // ==================== TYPING EVENTS ====================
    socket.on('typing', (data) => {
      const { roomId, conversationId } = data;

      if (roomId) {
        socket.to(`room-${roomId}`).emit('user-typing', { userId: socket.userId, roomId });
      } else if (conversationId) {
        socket.to(`conversation-${conversationId}`).emit('user-typing', { userId: socket.userId });
      }
    });

    socket.on('stop-typing', (data) => {
      const { roomId, conversationId } = data;

      if (roomId) {
        socket.to(`room-${roomId}`).emit('user-stop-typing', { userId: socket.userId });
      } else if (conversationId) {
        socket.to(`conversation-${conversationId}`).emit('user-stop-typing', { userId: socket.userId });
      }
    });

    // ==================== CONVERSATION EVENTS ====================
    socket.on('join-conversation', async (data) => {
      const { conversationId } = data;
      socket.join(`conversation-${conversationId}`);

      // Check if user is a participant
      const participant = await ConversationParticipant.findOne({
        where: { conversationId, userId: socket.userId },
      });

      if (participant) {
        io.to(`conversation-${conversationId}`).emit('user-joined-conversation', {
          userId: socket.userId,
        });
      }
    });

    socket.on('leave-conversation', (data) => {
      const { conversationId } = data;
      socket.leave(`conversation-${conversationId}`);

      io.to(`conversation-${conversationId}`).emit('user-left-conversation', {
        userId: socket.userId,
      });
    });

    // ==================== READ RECEIPT EVENTS ====================
    socket.on('mark-message-read', async (data) => {
      const { messageId } = data;

      try {
        const message = await Message.findByPk(messageId);

        if (!message) {
          return socket.emit('error', { message: 'Message not found' });
        }

        const existingReceipt = await MessageReadReceipt.findOne({
          where: { messageId, userId: socket.userId },
        });

        if (!existingReceipt) {
          await MessageReadReceipt.create({
            messageId,
            userId: socket.userId,
          });
        }

        if (message.conversationId) {
          io.to(`conversation-${message.conversationId}`).emit('message-read', {
            messageId,
            userId: socket.userId,
          });
        }
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // ==================== USER STATUS EVENTS ====================
    socket.on('update-status', async (data) => {
      const { status } = data;

      try {
        await User.update(
          { status, lastSeen: new Date() },
          { where: { id: socket.userId } }
        );

        io.emit('user-status-changed', {
          userId: socket.userId,
          status,
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // ==================== DISCONNECT EVENT ====================
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId}`);

      userSockets.delete(socket.userId);

      // Update user status to offline
      await User.update(
        { status: 'offline', lastSeen: new Date() },
        { where: { id: socket.userId } }
      );

      io.emit('user-offline', { userId: socket.userId });
    });
  });
};

module.exports = initializeSocket;
