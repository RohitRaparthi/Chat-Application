const { User, Conversation, ConversationParticipant, Message } = require('../models');
const { Op } = require('sequelize');

exports.createConversation = async (req, res, next) => {
  try {
    const { participantId } = req.body;

    if (participantId === req.userId) {
      return res.status(400).json({ message: 'Cannot create conversation with yourself' });
    }

    // Check if conversation already exists
    const existingConversation = await Conversation.findOne({
      include: [
        {
          model: ConversationParticipant,
          where: { userId: req.userId },
        },
      ],
    });

    // Search for existing conversation with both participants
    let conversation = null;
    if (existingConversation) {
      const allParticipants = await ConversationParticipant.findAll({
        where: { conversationId: existingConversation.id },
      });

      const participantIds = allParticipants.map(p => p.userId);
      if (participantIds.includes(participantId) && allParticipants.length === 2) {
        conversation = existingConversation;
      }
    }

    if (!conversation) {
      conversation = await Conversation.create();

      await ConversationParticipant.create({
        userId: req.userId,
        conversationId: conversation.id,
      });

      await ConversationParticipant.create({
        userId: participantId,
        conversationId: conversation.id,
      });
    }

    const fullConversation = await Conversation.findByPk(conversation.id, {
      include: [
        {
          model: User,
          as: 'participants',
          attributes: ['id', 'username', 'avatar', 'status'],
          through: { attributes: [] },
        },
      ],
    });

    res.status(201).json({
      message: 'Conversation created successfully',
      conversation: fullConversation,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.findAll({
      include: [
        {
          model: ConversationParticipant,
          where: { userId: req.userId },
          attributes: [],
        },
        {
          model: User,
          as: 'participants',
          attributes: ['id', 'username', 'avatar', 'status'],
          through: { attributes: [] },
        },
        {
          model: Message,
          as: 'messages',
          limit: 1,
          order: [['createdAt', 'DESC']],
          attributes: ['id', 'content', 'createdAt'],
          include: [
            {
              model: User,
              as: 'sender',
              attributes: ['id', 'username'],
            },
          ],
        },
      ],
      order: [['updatedAt', 'DESC']],
    });

    res.json(conversations);
  } catch (error) {
    next(error);
  }
};

exports.getConversationMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const messages = await Message.findAll({
      where: { conversationId },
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

    const total = await Message.count({ where: { conversationId } });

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
