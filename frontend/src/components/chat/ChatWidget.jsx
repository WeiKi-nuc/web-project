import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

export default function ChatWidget() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { connected, on, off, emit } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    on('chat:history', (history) => {
      setMessages(history);
    });

    on('chat:message', (message) => {
      setMessages(prev => [...prev.slice(-99), message]);
    });

    return () => {
      off('chat:history');
      off('chat:message');
    };
  }, [on, off]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && user && connected) {
      emit('chat:send', { content: newMessage });
      setNewMessage('');
    }
  };

  return (
    <div className={`fixed bottom-4 right-4 w-80 z-40 transition-all duration-300 ${isOpen ? 'h-96' : 'h-12'}`}>
      <div className="bg-gray-900 rounded-xl shadow-2xl border border-gray-700 h-full flex flex-col overflow-hidden">
        <div 
          className="flex items-center justify-between p-3 border-b border-gray-700 cursor-pointer hover:bg-gray-800/50 transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="text-white font-semibold">{t('chat.live_chat')}</span>
          <div className="flex items-center gap-2">
            <span className={`text-sm ${connected ? 'text-green-400' : 'text-red-400'}`}>
              ● {connected ? t('chat.online') : t('chat.offline')}
            </span>
            <span className="text-gray-400 transform transition-transform">
              {isOpen ? '▼' : '▲'}
            </span>
          </div>
        </div>
        
        {isOpen && (
          <>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.map((msg, i) => (
                <div key={i} className="flex gap-2">
                  {msg.User?.avatar ? (
                    <img src={msg.User.avatar || msg.userAvatar} alt="" className="w-7 h-7 rounded-full flex-shrink-0" />
                  ) : (
                    <div className="w-7 h-7 bg-gray-700 rounded-full flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="text-yellow-400 text-sm font-medium">
                      {msg.User?.username || msg.username || 'System'}
                    </span>
                    <p className="text-gray-300 text-sm break-words">{msg.content}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            
            {user ? (
              <form onSubmit={sendMessage} className="p-3 border-t border-gray-700">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={t('chat.type_message')}
                  className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  maxLength={500}
                />
              </form>
            ) : (
              <div className="p-3 border-t border-gray-700 text-center">
                <p className="text-gray-400 text-sm">{t('chat.login_required')}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
