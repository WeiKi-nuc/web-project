import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

export default function ItemCard({ id, Item, status, onSell, onWithdraw }) {
  const { t } = useTranslation();

  const getRarityBorder = (rarity) => {
    const borders = {
      consumer: 'border-rarity-consumer',
      industrial: 'border-rarity-industrial',
      milspec: 'border-rarity-milspec',
      restricted: 'border-rarity-restricted',
      classified: 'border-rarity-classified',
      covert: 'border-rarity-covert',
      knife: 'border-rarity-knife',
      gloves: 'border-rarity-gloves'
    };
    return borders[rarity] || 'border-gray-600';
  };

  const sellPrice = (Item.price * 0.85).toFixed(2);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`bg-gray-800/50 rounded-xl border-2 ${getRarityBorder(Item.rarity)} overflow-hidden`}
    >
      <div className="p-4">
        <div className="aspect-square flex items-center justify-center mb-3 bg-gray-900/50 rounded-lg">
          <img
            src={Item.image || '/default-item.png'}
            alt={Item.name}
            className="w-32 h-32 object-contain"
          />
        </div>
        
        <h3 className="text-white font-medium text-center mb-1 truncate">{Item.name}</h3>
        <p className={`text-center text-sm font-medium rarity-${Item.rarity}`}>
          {Item.rarity?.replace('-', ' ')}
        </p>
        <p className="text-yellow-400 text-center font-bold mt-2">
          {parseFloat(Item.price).toFixed(2)}€
        </p>
      </div>

      {status === 'available' && (
        <div className="grid grid-cols-2 border-t border-gray-700">
          <button
            onClick={() => onSell(id)}
            className="py-3 text-sm font-semibold text-gray-300 hover:bg-gray-700/50 transition-colors border-r border-gray-700"
          >
            {t('inventory.sell')} ({sellPrice}€)
          </button>
          <button
            onClick={() => onWithdraw(id)}
            className="py-3 text-sm font-semibold text-green-400 hover:bg-gray-700/50 transition-colors"
          >
            {t('inventory.withdraw')}
          </button>
        </div>
      )}

      {status !== 'available' && (
        <div className="py-3 border-t border-gray-700 text-center">
          <span className="text-sm text-gray-400 capitalize">{status}</span>
        </div>
      )}
    </motion.div>
  );
}
