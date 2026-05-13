const { User, Room, RoomMember, Message } = require('../models');
const { Op } = require('sequelize');

exports.createRoom = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const existingRoom = await Room.findOne({ where: { name } });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room name already exists' });
    }

    const room = await Room.create({
      name,
      description,
      creatorId: req.userId,
      isPublic: true,
    });

    // Add creator as first member
    await RoomMember.create({
      userId: req.userId,
      roomId: room.id,
    });

    res.status(201).json({
      message: 'Room created successfully',
      room: room,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRooms = async (req, res, next) => {
  try {
    const rooms = await Room.findAll({
      where: { isPublic: true },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: User,
          as: 'members',
          attributes: ['id', 'username', 'avatar'],
          through: { attributes: [] },
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(rooms);
  } catch (error) {
    next(error);
  }
};

exports.getRoomById = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findByPk(roomId, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: User,
          as: 'members',
          attributes: ['id', 'username', 'avatar', 'status'],
          through: { attributes: [] },
        },
        {
          model: Message,
          as: 'messages',
          limit: 50,
          order: [['createdAt', 'DESC']],
          include: [
            {
              model: User,
              as: 'sender',
              attributes: ['id', 'username', 'avatar'],
            },
          ],
        },
      ],
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    next(error);
  }
};

exports.joinRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findByPk(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const existingMember = await RoomMember.findOne({
      where: { userId: req.userId, roomId },
    });

    if (existingMember) {
      return res.status(400).json({ message: 'Already a member of this room' });
    }

    await RoomMember.create({
      userId: req.userId,
      roomId,
    });

    res.json({ message: 'Successfully joined the room' });
  } catch (error) {
    next(error);
  }
};

exports.leaveRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const roomMember = await RoomMember.findOne({
      where: { userId: req.userId, roomId },
    });

    if (!roomMember) {
      return res.status(404).json({ message: 'Not a member of this room' });
    }

    await roomMember.destroy();
    res.json({ message: 'Successfully left the room' });
  } catch (error) {
    next(error);
  }
};

exports.searchRooms = async (req, res, next) => {
  try {
    const { query } = req.query;

    const rooms = await Room.findAll({
      where: {
        isPublic: true,
        [Op.or]: [
          { name: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } },
        ],
      },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
        },
      ],
    });

    res.json(rooms);
  } catch (error) {
    next(error);
  }
};
