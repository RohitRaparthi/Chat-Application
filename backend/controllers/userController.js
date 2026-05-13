const { User, Op } = require('../models');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      where: { id: { [Op.ne]: req.userId } },
      attributes: { exclude: ['password'] },
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

exports.searchUsers = async (req, res, next) => {
  try {
    const { query } = req.query;

    const users = await User.findAll({
      where: {
        [Op.and]: [
          { id: { [Op.ne]: req.userId } },
          {
            [Op.or]: [
              { username: { [Op.like]: `%${query}%` } },
              { email: { [Op.like]: `%${query}%` } },
            ],
          },
        ],
      },
      attributes: { exclude: ['password'] },
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['online', 'offline', 'away'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const user = await User.findByPk(req.userId);
    user.status = status;
    user.lastSeen = new Date();
    await user.save();

    res.json({
      message: 'Status updated successfully',
      user: {
        id: user.id,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};
