import React, { useEffect, useState } from 'react';
import { useAuth, useChat } from '../hooks/useContext';
import RoomList from '../components/RoomList';
import ChatWindow from '../components/ChatWindow';
import UserList from '../components/UserList';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const {
    rooms,
    fetchRooms,
    fetchUsers,
    currentRoom,
    setCurrentRoom,
    updateUserStatus,
  } = useChat();
  const [activeTab, setActiveTab] = useState('rooms');
  const [showCreateRoom, setShowCreateRoom] = useState(false);

  useEffect(() => {
    fetchRooms();
    fetchUsers();
    updateUserStatus('online');
  }, []);

  return (
    <div className="dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Chat App</h1>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>

        <div className="user-info">
          <p className="username">{user?.username}</p>
          <p className="email">{user?.email}</p>
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Rooms
          </button>
          <button
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
        </div>

        {activeTab === 'rooms' && (
          <>
            <button
              className="create-room-btn"
              onClick={() => setShowCreateRoom(!showCreateRoom)}
            >
              + New Room
            </button>
            {showCreateRoom && <CreateRoomForm onClose={() => setShowCreateRoom(false)} />}
            <RoomList
              rooms={rooms}
              currentRoom={currentRoom}
              onSelectRoom={setCurrentRoom}
            />
          </>
        )}

        {activeTab === 'users' && <UserList />}
      </div>

      <div className="main-content">
        {currentRoom ? (
          <ChatWindow room={currentRoom} />
        ) : (
          <div className="welcome-message">
            <h2>Welcome to Chat App</h2>
            <p>Select a room to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CreateRoomForm({ onClose }) {
  const { createRoom } = useChat();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await createRoom(formData.name, formData.description);
      setFormData({ name: '', description: '' });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="create-room-form" onSubmit={handleSubmit}>
      {error && <div className="error-message">{error}</div>}
      <input
        type="text"
        placeholder="Room name"
        value={formData.name}
        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
        required
        minLength="3"
      />
      <textarea
        placeholder="Description (optional)"
        value={formData.description}
        onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create'}
      </button>
    </form>
  );
}
