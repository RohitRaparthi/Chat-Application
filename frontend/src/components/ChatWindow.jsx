import React, { useEffect, useState } from 'react';
import { useChat } from '../hooks/useContext';
import '../styles/ChatWindow.css';

export default function ChatWindow({ room }) {
  const {
    messages,
    setMessages,
    sendMessage,
    emitTyping,
    emitStopTyping,
    typingUsers,
    users,
    onlineUsers,
    socket,
  } = useChat();

  const [inputValue, setInputValue] = useState('');
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [roomMembers, setRoomMembers] = useState([]);

  useEffect(() => {
    if (room) {
      setMessages([]);
      setRoomMembers(room.members || []);
      if (socket) {
        socket.emit('join-room', { roomId: room.id });
        fetchMessages();
      }
    }

    return () => {
      if (socket) {
        socket.emit('leave-room', { roomId: room.id });
      }
    };
  }, [room]);

  const fetchMessages = async () => {
    try {
      const response = await fetch(
        `https://chat-application-rxzm.onrender.com/api/messages/room/${room.id}?limit=50`
      );
      const data = await response.json();
      setMessages(data.messages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);

    if (typingTimeout) clearTimeout(typingTimeout);
    emitTyping(room.id, null);

    const timeout = setTimeout(() => {
      emitStopTyping(room.id, null);
    }, 1000);
    setTypingTimeout(timeout);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    sendMessage(inputValue, room.id, null);
    setInputValue('');
    emitStopTyping(room.id, null);
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="room-info">
          <h2>{room.name}</h2>
          <p>{room.description}</p>
        </div>
        <div className="member-count">{roomMembers.length} members</div>
      </div>

      <div className="messages-container">
        {messages.map((msg) => (
          <div key={msg.id} className="message">
            <div className="message-header">
              <strong>{msg.sender?.username}</strong>
              <small>{new Date(msg.createdAt).toLocaleTimeString()}</small>
            </div>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
      </div>

      {typingUsers.size > 0 && (
        <div className="typing-indicator">
          {Array.from(typingUsers)
            .map(
              (userId) =>
                users.find((u) => u.id === userId)?.username || 'Someone'
            )
            .join(', ')}{' '}
          is typing...
        </div>
      )}

      <form className="message-input" onSubmit={handleSendMessage}>
        <input
          type="text"
          placeholder="Type a message..."
          value={inputValue}
          onChange={handleInputChange}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
