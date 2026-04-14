import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSocket } from '../../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

export default function LiveFeed() {
  const { t } = useTranslation();
  const { on, off } = useSocket();
  const [openings, setOpenings] = useState([]);

  useEffect(() => {
    fetchInitialFeed();

    on('live-feed:new', (opening) => {
      setOpenings(prev => [opening, ...prev.slice(0, 19)]);
    });

    return () => {
      off('live-feed:new');
    };
  }, [on, off]);

  const fetchInitialFeed = async () => {
    try {
      const response = await api.get('/cases/live-feed', { params: { limit: 20 } });
      setOpenings(response.data);
    } catch (error) {
      console.error('Failed to fetch live feed:', error);
    }
  };

  const getRarityColor = (rarity) => {
    const colors = {
      consumer: 'text-rarity-consumer',
      industrial: 'text-rarity-industrial',
      milspec: 'text-rarity-milspec',
      restricted: 'text-rarity-restricted',
      classified: 'text-rarity-classified',
      covert: 'text-rarity-covert',
      knife: 'text-rarity-knife',
      gloves: 'text-rarity-gloves'
    };
    return colors[rarity] || 'text-white';
  };

  return (
    <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-white font-semibold">{t('home.live_openings')}</span>
        </div>
      </div>
      
      <div className="max-h-80 overflow-y-auto">
        <AnimatePresence>
          {openings.map((opening, index) => (
            <motion.div
              key={opening.id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex items-center gap-3 p-3 ${index !== openings.length - 1 ? 'border-b border-gray-700/50' : ''} hover:bg-gray-700/30 transition-colors`}
            >
              <img
                src={opening.User?.avatar || opening.user?.avatar}
                alt=""
                className="w-8 h-8 rounded-full"
              />
              <div className="flex-1 min-w-0">
                <p className="text-gray-300 text-sm truncate">
                  <span className="text-yellow-400 font-medium">
                    {opening.User?.username || opening.user?.username}
                  </span>
                  {' '}opened{' '}
                  <span className="text-white font-medium">
                    {opening.Case?.name || opening.case?.name}
                  </span>
                </p>
                <p className={`text-sm font-medium ${getRarityColor(opening.Item?.rarity || opening.item?.rarity)}`}>
                  {opening.Item?.name || opening.item?.name}
                </p>
              </div>
              <span className="text-yellow-400 font-bold text-sm whitespace-nowrap">
                {(opening.Item?.price || opening.item?.price).toFixed(2)}€
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
