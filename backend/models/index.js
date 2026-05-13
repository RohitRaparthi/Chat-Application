const { Op } = require('sequelize');
const User = require('./User');
const Room = require('./Room');
const Message = require('./Message');
const Conversation = require('./Conversation');
const ConversationParticipant = require('./ConversationParticipant');
const MessageReadReceipt = require('./MessageReadReceipt');
const RoomMember = require('./RoomMember');

// User relationships
User.hasMany(Room, { foreignKey: 'creatorId', as: 'createdRooms' });
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
User.hasMany(RoomMember, { foreignKey: 'userId' });
User.hasMany(ConversationParticipant, { foreignKey: 'userId' });
User.hasMany(MessageReadReceipt, { foreignKey: 'userId' });

// Room relationships
Room.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });
Room.hasMany(Message, { foreignKey: 'roomId', as: 'messages' });
Room.hasMany(RoomMember, { foreignKey: 'roomId' });
Room.belongsToMany(User, {
  through: RoomMember,
  foreignKey: 'roomId',
  otherKey: 'userId',
  as: 'members',
});

// Message relationships
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
Message.belongsTo(Room, { foreignKey: 'roomId' });
Message.belongsTo(Conversation, { foreignKey: 'conversationId' });
Message.hasMany(MessageReadReceipt, { foreignKey: 'messageId' });

// Conversation relationships
Conversation.hasMany(ConversationParticipant, { foreignKey: 'conversationId' });
Conversation.hasMany(Message, { foreignKey: 'conversationId', as: 'messages' });
Conversation.belongsToMany(User, {
  through: ConversationParticipant,
  foreignKey: 'conversationId',
  otherKey: 'userId',
  as: 'participants',
});

// ConversationParticipant relationships
ConversationParticipant.belongsTo(User, { foreignKey: 'userId' });
ConversationParticipant.belongsTo(Conversation, { foreignKey: 'conversationId' });

// MessageReadReceipt relationships
MessageReadReceipt.belongsTo(Message, { foreignKey: 'messageId' });
MessageReadReceipt.belongsTo(User, { foreignKey: 'userId' });

// RoomMember relationships
RoomMember.belongsTo(User, { foreignKey: 'userId' });
RoomMember.belongsTo(Room, { foreignKey: 'roomId' });

module.exports = {
  User,
  Room,
  Message,
  Conversation,
  ConversationParticipant,
  MessageReadReceipt,
  RoomMember,
  Op,
};
