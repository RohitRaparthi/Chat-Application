const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RoomMember = sequelize.define(
  'RoomMember',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    roomId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Rooms',
        key: 'id',
      },
    },
  },
  {
    timestamps: true,
    underscored: true,
  }
);

module.exports = RoomMember;
