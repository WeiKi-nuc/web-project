import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function CaseCard({ id, name, price, rtp, image, itemCount, category }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const categoryColors = {
    standard: 'from-blue-600 to-blue-800',
    premium: 'from-purple-600 to-purple-800',
    exclusive: 'from-yellow-600 to-orange-600',
    knife: 'from-red-600 to-red-800'
  };

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className="group cursor-pointer"
      onClick={() => navigate(`/cases/${id}`)}
    >
      <div className={`bg-gradient-to-br ${categoryColors[category] || categoryColors.standard} rounded-xl p-1`}>
        <div className="bg-gray-900 rounded-lg p-4 h-full flex flex-col items-center">
          <div className="relative mb-4">
            <motion.img
              src={image || '/default-case.png'}
              alt={name}
              className="w-36 h-36 object-contain drop-shadow-2xl"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <span className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded-full font-bold">
              {itemCount} {t('common.items')}
            </span>
          </div>
          
          <h3 className="text-lg font-bold text-white text-center mb-3 group-hover:text-yellow-400 transition-colors">
            {name}
          </h3>
          
          <div className="flex items-center gap-4 mb-4 w-full justify-center">
            <div className="text-center">
              <p className="text-xs text-gray-400">{t('common.price')}</p>
              <p className="text-yellow-400 font-bold">{parseFloat(price).toFixed(2)}€</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-400">{t('common.rtp')}</p>
              <p className="text-green-400 font-bold">{rtp}%</p>
            </div>
          </div>
          
          <button className="w-full px-4 py-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg font-bold text-black hover:from-yellow-400 hover:to-orange-400 transition-all group-hover:shadow-lg group-hover:shadow-yellow-500/30">
            {t('cases.open_case')}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
