const express = require('express');
const { body } = require('express-validator');
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');
const validate = require('../utils/validate');

const router = express.Router();

router.post(
  '/',
  auth,
  [
    body('content').notEmpty().withMessage('Content is required'),
  ],
  validate,
  messageController.createMessage
);

router.get('/room/:roomId', messageController.getRoomMessages);

router.put(
  '/:messageId',
  auth,
  [body('content').notEmpty().withMessage('Content is required')],
  validate,
  messageController.editMessage
);

router.delete('/:messageId', auth, messageController.deleteMessage);

router.post('/:messageId/read', auth, messageController.markMessageAsRead);

module.exports = router;
