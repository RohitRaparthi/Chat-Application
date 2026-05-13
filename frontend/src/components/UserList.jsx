import React, { useEffect } from 'react';
import { useChat } from '../hooks/useContext';
import '../styles/UserList.css';

export default function UserList() {
  const { users, fetchUsers, onlineUsers } = useChat();

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="user-list">
      <h3>Online Users</h3>
      <div className="users">
        {users.map((user) => (
          <div
            key={user.id}
            className={`user-item ${onlineUsers.has(user.id) ? 'online' : 'offline'}`}
          >
            <div className="user-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} />
              ) : (
                <div className="default-avatar">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="user-info">
              <div className="user-name">{user.username}</div>
              <div className="user-status">
                {onlineUsers.has(user.id) ? 'Online' : 'Offline'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
