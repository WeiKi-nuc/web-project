import React from 'react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { Shield, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const ChatMessage = ({ message, isOwn }) => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const handleDelete = () => {
    if (socket && user?.role === 'admin') {
      socket.emit('chat:delete', { messageId: message.id });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        <img
          src={message.avatar || '/default-avatar.png'}
          alt={message.username}
          className="w-8 h-8 rounded-full border border-dark-600"
        />
      </div>

      {/* Content */}
      <div className={`flex-1 ${isOwn ? 'text-right' : ''}`}>
        <div className={`inline-flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
          {/* Username & Time */}
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-sm font-semibold ${
              message.role === 'admin' ? 'text-primary-400' : 'text-gray-300'
            }`}>
              {message.username}
              {message.role === 'admin' && (
                <Shield className="w-3 h-3 inline ml-1 text-primary-400" />
              )}
            </span>
            <span className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
            </span>
            {user?.role === 'admin' && (
              <button
                onClick={handleDelete}
                className="text-red-400 hover:text-red-300 opacity-0 hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Message */}
          <div
            className={`px-3 py-2 rounded-2xl max-w-[250px] break-words ${
              isOwn
                ? 'bg-primary-600 text-white rounded-br-md'
                : 'bg-dark-700 text-gray-200 rounded-bl-md'
            }`}
          >
            <p className="text-sm">{message.message}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;
