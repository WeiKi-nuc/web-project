import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../../hooks/useSocket';
import { formatDistanceToNow } from 'date-fns';

interface Drop {
  id: number;
  userId: number;
  username: string;
  avatar_url: string;
  caseName: string;
  itemName: string;
  itemImage: string;
  rarity: string;
  value: number;
  timestamp: Date;
}

const rarityColors: Record<string, string> = {
  consumer: 'bg-rarity-consumer',
  industrial: 'bg-rarity-industrial',
  milspec: 'bg-rarity-milspec',
  restricted: 'bg-rarity-restricted',
  classified: 'bg-rarity-classified',
  covert: 'bg-rarity-covert',
  gold: 'bg-rarity-gold',
};

const RecentDrops: React.FC = () => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const [drops, setDrops] = useState<Drop[]>([]);

  useEffect(() => {
    if (!socket) return;

    socket.on('case:drop', (drop: Drop) => {
      setDrops((prev) => [drop, ...prev.slice(0, 19)]);
    });

    return () => {
      socket.off('case:drop');
    };
  }, [socket]);

  return (
    <div className="card overflow-hidden">
      <div className="max-h-96 overflow-y-auto">
        <AnimatePresence initial={false}>
          {drops.map((drop, index) => (
            <motion.div
              key={drop.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-4 p-4 border-b border-dark-200 last:border-0 hover:bg-dark-300 transition-colors"
            >
              <img
                src={drop.avatar_url || '/default-avatar.png'}
                alt={drop.username}
                className="w-10 h-10 rounded-full"
              />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium truncate">
                    {drop.username}
                  </span>
                  <span className="text-gray-500 text-sm">
                    {t('drops.opened')} {drop.caseName}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${rarityColors[drop.rarity] || 'bg-gray-500'}`} />
                  <span className="text-sm text-gray-300 truncate">{drop.itemName}</span>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-white font-semibold">{drop.value.toFixed(2)}₮</p>
                <p className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(drop.timestamp), { addSuffix: true })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {drops.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            {t('drops.no_drops')}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentDrops;
