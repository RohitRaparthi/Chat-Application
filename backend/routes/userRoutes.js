const express = require('express');
const { query } = require('express-validator');
const conversationController = require('../controllers/conversationController');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const validate = require('../utils/validate');

const router = express.Router();

// Conversation routes
router.post('/conversations', auth, conversationController.createConversation);

router.get('/conversations', auth, conversationController.getUserConversations);

router.get('/conversations/:conversationId/messages', auth, conversationController.getConversationMessages);

// User routes
router.get('/', auth, userController.getAllUsers);

router.get(
  '/search',
  auth,
  [query('query').isString().withMessage('Search query must be a string')],
  validate,
  userController.searchUsers
);

router.put('/status', auth, userController.updateUserStatus);

module.exports = router;
