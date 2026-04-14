import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp } from 'lucide-react';

const CaseCard = ({ id, name, price, image, items, isHot, isNew, onOpen, onView }) => {
  const { t } = useTranslation();

  // Calculate RTP (Return to Player percentage)
  const rtp = items?.reduce((acc, item) => acc + (item.probability * item.price), 0) / price * 100 || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="card card-hover overflow-hidden group"
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-gradient-to-br from-dark-700 to-dark-800 p-6 flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {isNew && (
            <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-lg border border-green-500/30">
              {t('cases.new')}
            </span>
          )}
          {isHot && (
            <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs font-semibold rounded-lg border border-orange-500/30 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {t('cases.hot')}
            </span>
          )}
        </div>

        {/* Case Image */}
        <motion.img
          src={image}
          alt={name}
          className="w-32 h-32 object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
          whileHover={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.5 }}
        />

        {/* Hover Glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <h3 className="text-lg font-semibold text-white truncate group-hover:text-primary-400 transition-colors">
          {name}
        </h3>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-400">
            <Sparkles className="w-4 h-4 text-yellow-500" />
            <span>{items?.length || 0} {t('cases.items')}</span>
          </div>
          <div className="text-gray-400">
            RTP: <span className="text-green-400 font-medium">{rtp.toFixed(1)}%</span>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-2xl font-bold text-white">
            ${price?.toFixed(2)}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onView?.(id)}
              className="px-3 py-2 text-sm font-medium text-gray-300 hover:text-white bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors"
            >
              {t('cases.view')}
            </button>
            <button
              onClick={() => onOpen?.(id)}
              className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 rounded-lg shadow-lg shadow-primary-500/25 transition-all hover:scale-105 active:scale-95"
            >
              {t('cases.open')}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CaseCard;
