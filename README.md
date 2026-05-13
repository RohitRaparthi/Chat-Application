# Chat Application - Real-time Chat System

A full-featured real-time chat application built with React.js, Node.js, Express.js, Socket.io, and SQLite.

## Features

### User Features
- ✅ User Authentication (Registration & Login with JWT)
- ✅ Real-time messaging in public rooms and private conversations
- ✅ User online/offline status tracking
- ✅ Typing indicators for real-time typing feedback
- ✅ Message read receipts for private messages
- ✅ Message editing and deletion
- ✅ User profile management
- ✅ Search functionality for rooms and users
- ✅ Create and manage public chat rooms
- ✅ Join/leave rooms dynamically
- ✅ @mentions support (structure in place)
- ✅ Responsive design

### Technical Features
- Real-time WebSocket communication with Socket.io
- Secure JWT-based authentication
- SQLite database with Sequelize ORM
- RESTful API
- Input validation and error handling
- CORS enabled for frontend-backend communication

## Technology Stack

### Frontend
- React 18.2
- Vite
- Socket.io-client
- Axios
- React Router
- CSS3

### Backend
- Node.js
- Express.js
- Socket.io
- Sequelize ORM
- SQLite3
- JWT (jsonwebtoken)
- bcryptjs

### Database
- SQLite

## Project Structure

```
Chat Application/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── models/
│   │   ├── User.js
│   │   ├── Room.js
│   │   ├── Message.js
│   │   ├── Conversation.js
│   │   ├── ConversationParticipant.js
│   │   ├── MessageReadReceipt.js
│   │   ├── RoomMember.js
│   │   └── index.js             # Model relationships
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── roomController.js
│   │   ├── messageController.js
│   │   ├── conversationController.js
│   │   └── userController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── roomRoutes.js
│   │   ├── messageRoutes.js
│   │   └── userRoutes.js
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── errorHandler.js
│   ├── socket/
│   │   └── socketHandler.js     # Socket.io event handlers
│   ├── utils/
│   │   ├── auth.js              # Auth helper functions
│   │   └── validate.js          # Validation middleware
│   ├── tests/
│   ├── migrations/
│   ├── server.js                # Main server file
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── RoomList.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   └── UserList.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── context/
│   │   │   └── ChatContext.jsx  # Global state management
│   │   ├── hooks/
│   │   │   └── useContext.js
│   │   ├── styles/
│   │   │   ├── Auth.css
│   │   │   ├── Dashboard.css
│   │   │   ├── RoomList.css
│   │   │   ├── ChatWindow.css
│   │   │   └── UserList.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .gitignore
│
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
DATABASE_URL=sqlite:./chat.db
CORS_ORIGIN=http://localhost:3000
```

4. Start the backend server:
```bash
npm run dev
```

The backend will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires authentication)
- `PUT /api/auth/profile` - Update user profile (requires authentication)

### Rooms
- `GET /api/rooms` - Get all public rooms
- `POST /api/rooms` - Create a new room (requires authentication)
- `GET /api/rooms/:roomId` - Get room details
- `POST /api/rooms/:roomId/join` - Join a room (requires authentication)
- `POST /api/rooms/:roomId/leave` - Leave a room (requires authentication)
- `GET /api/rooms/search?query=` - Search rooms

### Messages
- `POST /api/messages` - Send a message (requires authentication)
- `GET /api/messages/room/:roomId` - Get room messages
- `PUT /api/messages/:messageId` - Edit a message (requires authentication)
- `DELETE /api/messages/:messageId` - Delete a message (requires authentication)
- `POST /api/messages/:messageId/read` - Mark message as read (requires authentication)

### Users
- `GET /api/users` - Get all users (requires authentication)
- `GET /api/users/search?query=` - Search users (requires authentication)
- `PUT /api/users/status` - Update user status (requires authentication)

## Socket.io Events

### Sent by Client

#### Room Events
- `join-room` - Join a room
- `leave-room` - Leave a room

#### Message Events
- `send-message` - Send a message
- `edit-message` - Edit a message
- `delete-message` - Delete a message
- `mark-message-read` - Mark message as read

#### Typing Events
- `typing` - User is typing
- `stop-typing` - User stopped typing

#### User Events
- `update-status` - Update user status

#### Conversation Events
- `join-conversation` - Join a conversation
- `leave-conversation` - Leave a conversation

### Received by Client

- `user-online` - User came online
- `user-offline` - User went offline
- `new-message` - New message received
- `message-edited` - Message was edited
- `message-deleted` - Message was deleted
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing
- `user-joined-room` - User joined room
- `user-left-room` - User left room
- `message-read` - Message was read
- `user-status-changed` - User status changed


## Deployment

### Frontend Deployment (Vercel/Netlify)

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Deploy the `dist` folder to Vercel or Netlify

### Backend Deployment (Render)

1. Create a Render account and connect GitHub
2. Create a new Web Service
3. Configure environment variables
4. Deploy


## Testing

### Backend Testing

Run tests:
```bash
cd backend
npm test
```

## Features Implemented

✅ User Authentication
✅ Real-time Messaging
✅ Public Rooms
✅ Private Conversations
✅ Typing Indicators
✅ Online Status
✅ Message Edit/Delete
✅ Read Receipts
✅ User Search
✅ Room Search
✅ Responsive UI
✅ Error Handling
✅ Input Validation
✅ Socket.io Real-time Events

## Future Enhancements

- [ ] File sharing and media uploads
- [ ] Video/audio calling
- [ ] Message reactions and emojis
- [ ] User roles and permissions
- [ ] Message search functionality
- [ ] Thread/nested conversations
- [ ] User blocking
- [ ] Message reactions
- [ ] Rich text editor
- [ ] Dark mode
- [ ] Mobile app (React Native)
- [ ] End-to-end encryption

## 👤 Author

**Rohit Raparthi**  
📧 [rohit.raparthi2003@gmail.com](mailto:rohit.raparthi2003@gmail.com)  
💼 [LinkedIn](https://www.linkedin.com/in/rohit-raparthi/) / [GitHub](https://github.com/RohitRaparthi/)

---

**Happy Chatting! 🚀**
