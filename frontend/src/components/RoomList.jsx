import React from 'react';
import '../styles/RoomList.css';

export default function RoomList({ rooms, currentRoom, onSelectRoom }) {
  return (
    <div className="room-list">
      <h3>Public Rooms</h3>
      <div className="rooms">
        {rooms.map((room) => (
          <div
            key={room.id}
            className={`room-item ${currentRoom?.id === room.id ? 'active' : ''}`}
            onClick={() => onSelectRoom(room)}
          >
            <div className="room-name">{room.name}</div>
            <div className="room-members">{room.members?.length || 0} members</div>
          </div>
        ))}
        {rooms.length === 0 && <p className="empty-message">No rooms available</p>}
      </div>
    </div>
  );
}
