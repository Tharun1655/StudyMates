import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { Send, Smile, Loader2 } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

function formatMsgTime(dateStr) {
  const date = new Date(dateStr);
  if (isToday(date)) return format(date, 'h:mm a');
  if (isYesterday(date)) return 'Yesterday ' + format(date, 'h:mm a');
  return format(date, 'MMM d, h:mm a');
}

export default function ChatPanel({ groupId }) {
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Join group room & listen for messages
  useEffect(() => {
    if (!socket || !groupId) return;

    const fetchHistory = async () => {
      try {
        const res = await api.get(`/messages/${groupId}`);
        setMessages(res.data.messages || res.data || []);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setLoading(false);
        setTimeout(scrollToBottom, 100);
      }
    };
    fetchHistory();

    socket.emit('joinRoom', groupId);

    socket.on('receiveMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
      setTimeout(scrollToBottom, 100);
    });

    socket.on('userTyping', ({ userId, name }) => {
      if (userId !== user?._id) {
        setTypingUsers((prev) => {
          if (prev.find((u) => u.userId === userId)) return prev;
          return [...prev, { userId, userName: name }];
        });
      }
    });

    socket.on('userStopTyping', ({ userId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    });

    return () => {
      socket.emit('leaveRoom', groupId);
      socket.off('receiveMessage');
      socket.off('userTyping');
      socket.off('userStopTyping');
    };
  }, [socket, groupId, user?._id, scrollToBottom]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit('sendMessage', {
      groupId,
      content: newMessage.trim(),
    });

    setNewMessage('');
    socket.emit('stopTyping', groupId);
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (!socket) return;

    socket.emit('typing', groupId);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', groupId);
    }, 2000);
  };

  const isOwnMessage = (msg) => {
    return msg.sender?._id === user?._id || msg.sender === user?._id;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
        <h3 className="text-sm font-semibold text-white">Group Chat</h3>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-400'}`} />
          <span className="text-xs text-slate-500">{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4">
              <Smile className="w-8 h-8 text-indigo-400" />
            </div>
            <p className="text-sm font-medium text-slate-400">No messages yet</p>
            <p className="text-xs text-slate-500 mt-1">Be the first to say hello!</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const own = isOwnMessage(msg);
            return (
              <div
                key={msg._id || i}
                className={`flex ${own ? 'justify-end' : 'justify-start'} animate-fadeIn`}
              >
                <div className={`max-w-[75%] ${own ? 'order-2' : 'order-1'}`}>
                  {/* Sender name (for others) */}
                  {!own && (
                    <p className="text-[11px] font-medium text-indigo-400 mb-1 ml-3">
                      {msg.sender?.name || 'User'}
                    </p>
                  )}
                  {/* Bubble */}
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      own
                        ? 'gradient-primary text-white rounded-br-md shadow-lg shadow-indigo-500/20'
                        : 'bg-white/5 text-slate-200 rounded-bl-md border border-white/5'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {/* Timestamp */}
                  <p className={`text-[10px] text-slate-500 mt-1 ${own ? 'text-right mr-3' : 'ml-3'}`}>
                    {msg.createdAt ? formatMsgTime(msg.createdAt) : ''}
                  </p>
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 px-3 animate-fadeIn">
            <div className="flex gap-1 py-2 px-3 rounded-full bg-white/5">
              <span className="typing-dot w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span className="typing-dot w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span className="typing-dot w-1.5 h-1.5 rounded-full bg-indigo-400" />
            </div>
            <span className="text-[11px] text-slate-500">
              {typingUsers.map((u) => u.userName).join(', ')} typing...
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSend} className="px-4 py-3 border-t border-white/5">
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/5 focus-within:border-indigo-500/30 transition-colors">
          <input
            type="text"
            value={newMessage}
            onChange={handleTyping}
            placeholder="Type a message..."
            className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-500 outline-none"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className={`p-2.5 rounded-lg transition-all ${
              newMessage.trim()
                ? 'gradient-primary text-white shadow-lg shadow-indigo-500/20 hover:opacity-90'
                : 'bg-white/5 text-slate-600 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
