const { Message, MessageReadReceipt, User, Room, Conversation } = require('../models');

exports.createMessage = async (req, res, next) => {
  try {
    const { content, roomId, conversationId } = req.body;

    if (!content || (!roomId && !conversationId)) {
      return res.status(400).json({ message: 'Content and either roomId or conversationId are required' });
    }

    const message = await Message.create({
      content,
      senderId: req.userId,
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

    res.status(201).json({
      message: 'Message created successfully',
      data: fullMessage,
    });
  } catch (error) {
    next(error);
  }
};

exports.getRoomMessages = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const messages = await Message.findAll({
      where: { roomId },
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'username', 'avatar'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    const total = await Message.count({ where: { roomId } });

    res.json({
      messages: messages.reverse(),
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    next(error);
  }
};

exports.editMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    const message = await Message.findByPk(messageId);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.senderId !== req.userId) {
      return res.status(403).json({ message: 'Cannot edit someone else\'s message' });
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

    res.json({
      message: 'Message updated successfully',
      data: updatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findByPk(messageId);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.senderId !== req.userId) {
      return res.status(403).json({ message: 'Cannot delete someone else\'s message' });
    }

    await message.destroy();
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.markMessageAsRead = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findByPk(messageId);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const existingReceipt = await MessageReadReceipt.findOne({
      where: { messageId, userId: req.userId },
    });

    if (!existingReceipt) {
      await MessageReadReceipt.create({
        messageId,
        userId: req.userId,
        readAt: new Date(),
      });
    }

    res.json({ message: 'Message marked as read' });
  } catch (error) {
    next(error);
  }
};
