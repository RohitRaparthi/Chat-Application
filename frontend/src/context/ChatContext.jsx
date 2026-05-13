import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

export const AuthContext = createContext();
export const ChatContext = createContext();

const API_URL = 'https://chat-application-rxzm.onrender.com/api';
const SOCKET_URL = 'https://chat-application-rxzm.onrender.com';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    setLoading(false);
  }, []);

  const register = async (username, email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        username,
        email,
        password,
      });

      const { token, user } = response.data;
      setToken(token);
      setUser(user);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Registration failed' };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      const { token, user } = response.data;
      setToken(token);
      setUser(user);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Login failed' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const ChatProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState(new Set());

  const { token } = useContext(AuthContext);

  // Initialize axios with token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;

    const newSocket = io(SOCKET_URL, {
      auth: { token },
      reconnection: true,
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
    });

    newSocket.on('user-online', (data) => {
      setOnlineUsers((prev) => new Set([...prev, data.userId]));
    });

    newSocket.on('user-offline', (data) => {
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(data.userId);
        return updated;
      });
    });

    newSocket.on('new-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on('message-edited', (message) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === message.id ? message : msg))
      );
    });

    newSocket.on('message-deleted', (data) => {
      setMessages((prev) => prev.filter((msg) => msg.id !== data.messageId));
    });

    newSocket.on('user-typing', (data) => {
      setTypingUsers((prev) => new Set([...prev, data.userId]));
    });

    newSocket.on('user-stop-typing', (data) => {
      setTypingUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(data.userId);
        return updated;
      });
    });

    newSocket.on('user-joined-room', (data) => {
      // Handle room join
    });

    newSocket.on('user-left-room', (data) => {
      // Handle room leave
    });

    newSocket.on('message-read', (data) => {
      // Handle read receipt
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  const fetchRooms = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms`);
      setRooms(response.data);
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  }, []);

  // Fetch rooms and users on component mount and when token changes
  useEffect(() => {
    if (!token) return;

    fetchRooms();
    fetchUsers();
  }, [token, fetchRooms, fetchUsers]);

  const createRoom = useCallback(
    async (name, description) => {
      try {
        const response = await axios.post(`${API_URL}/rooms`, {
          name,
          description,
        });
        setRooms((prev) => [response.data.room, ...prev]);
        return response.data.room;
      } catch (error) {
        throw error.response?.data || { message: 'Failed to create room' };
      }
    },
    []
  );

  const joinRoom = useCallback(
    async (roomId) => {
      try {
        await axios.post(`${API_URL}/rooms/${roomId}/join`);
        if (socket) {
          socket.emit('join-room', { roomId });
        }
      } catch (error) {
        throw error.response?.data || { message: 'Failed to join room' };
      }
    },
    [socket]
  );

  const leaveRoom = useCallback(
    async (roomId) => {
      try {
        await axios.post(`${API_URL}/rooms/${roomId}/leave`);
        if (socket) {
          socket.emit('leave-room', { roomId });
        }
      } catch (error) {
        throw error.response?.data || { message: 'Failed to leave room' };
      }
    },
    [socket]
  );

  const sendMessage = useCallback(
    (content, roomId, conversationId) => {
      if (socket) {
        socket.emit('send-message', {
          content,
          roomId,
          conversationId,
        });
      }
    },
    [socket]
  );

  const editMessage = useCallback(
    (messageId, content) => {
      if (socket) {
        socket.emit('edit-message', { messageId, content });
      }
    },
    [socket]
  );

  const deleteMessage = useCallback(
    (messageId) => {
      if (socket) {
        socket.emit('delete-message', { messageId });
      }
    },
    [socket]
  );

  const emitTyping = useCallback(
    (roomId, conversationId) => {
      if (socket) {
        socket.emit('typing', { roomId, conversationId });
      }
    },
    [socket]
  );

  const emitStopTyping = useCallback(
    (roomId, conversationId) => {
      if (socket) {
        socket.emit('stop-typing', { roomId, conversationId });
      }
    },
    [socket]
  );

  const updateUserStatus = useCallback(
    async (status) => {
      try {
        await axios.put(`${API_URL}/users/status`, { status });
        if (socket) {
          socket.emit('update-status', { status });
        }
      } catch (error) {
        console.error('Failed to update status:', error);
      }
    },
    [socket]
  );

  return (
    <ChatContext.Provider
      value={{
        socket,
        rooms,
        conversations,
        currentRoom,
        setCurrentRoom,
        currentConversation,
        setCurrentConversation,
        messages,
        setMessages,
        users,
        onlineUsers,
        typingUsers,
        fetchRooms,
        fetchUsers,
        createRoom,
        joinRoom,
        leaveRoom,
        sendMessage,
        editMessage,
        deleteMessage,
        emitTyping,
        emitStopTyping,
        updateUserStatus,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
