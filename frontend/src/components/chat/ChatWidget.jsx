import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Users } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

const ChatWidget = () => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const { isAuthenticated, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Join chat room when opened
  useEffect(() => {
    if (isOpen && socket) {
      socket.emit('chat:join');
      
      return () => {
        socket.emit('chat:leave');
      };
    }
  }, [isOpen, socket]);

  // Listen for chat events
  useEffect(() => {
    if (!socket) return;

    socket.on('chat:message', (message) => {
      setMessages((prev) => [...prev.slice(-99), message]);
    });

    socket.on('chat:history', (history) => {
      setMessages(history);
    });

    socket.on('chat:online', (count) => {
      setOnlineCount(count);
    });

    socket.on('chat:typing', (data) => {
      setIsTyping(data.isTyping);
    });

    socket.on('chat:error', (error) => {
      console.error('Chat error:', error);
    });

    return () => {
      socket.off('chat:message');
      socket.off('chat:history');
      socket.off('chat:online');
      socket.off('chat:typing');
      socket.off('chat:error');
    };
  }, [socket]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (message) => {
    if (!socket || !message.trim()) return;
    socket.emit('chat:message', { message: message.trim() });
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full shadow-lg shadow-primary-500/30 flex items-center justify-center"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <MessageCircle className="w-6 h-6 text-white" />
        )}
        {!isOpen && onlineCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full text-xs font-bold text-white flex items-center justify-center">
            {onlineCount > 99 ? '99+' : onlineCount}
          </span>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-40 w-96 h-[500px] bg-dark-800 rounded-2xl border border-dark-700 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-dark-700 border-b border-dark-600">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-primary-400" />
                <span className="font-semibold text-white">{t('chat.title')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Users className="w-4 h-4" />
                <span>{onlineCount}</span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>{t('chat.no_messages')}</p>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <ChatMessage
                    key={msg.id || index}
                    message={msg}
                    isOwn={msg.userId === user?.id}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Typing Indicator */}
            {isTyping && (
              <div className="px-4 py-2 text-xs text-gray-500">
                {t('chat.typing')}
              </div>
            )}

            {/* Input */}
            <ChatInput
              onSend={handleSendMessage}
              disabled={!isAuthenticated}
              placeholder={isAuthenticated ? t('chat.placeholder') : t('chat.login_required')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
