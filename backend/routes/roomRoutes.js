const express = require('express');
const { body, query } = require('express-validator');
const roomController = require('../controllers/roomController');
const auth = require('../middleware/auth');
const validate = require('../utils/validate');

const router = express.Router();

router.post(
  '/',
  auth,
  [
    body('name').isLength({ min: 3, max: 50 }).withMessage('Room name must be between 3 and 50 characters'),
    body('description').optional().isString(),
  ],
  validate,
  roomController.createRoom
);

router.get('/', roomController.getAllRooms);

router.get(
  '/search',
  [query('query').isString().withMessage('Search query must be a string')],
  validate,
  roomController.searchRooms
);

router.get('/:roomId', roomController.getRoomById);

router.post('/:roomId/join', auth, roomController.joinRoom);

router.post('/:roomId/leave', auth, roomController.leaveRoom);

module.exports = router;
