import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

export default function OpeningModal({ caseItem, item, onClose }) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState('spinning');

  useEffect(() => {
    const timer1 = setTimeout(() => setPhase('revealing'), 2000);
    const timer2 = setTimeout(() => setPhase('complete'), 3500);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl mx-4">
        <AnimatePresence mode="wait">
          {phase === 'spinning' && (
            <motion.div
              key="spinning"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-center"
            >
              <div className="relative w-48 h-48 mx-auto mb-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }}
                  className="w-full h-full rounded-full border-4 border-yellow-500 border-t-transparent"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src={caseItem.image || '/default-case.png'}
                    alt=""
                    className="w-24 h-24 object-contain"
                  />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{t('cases.opening_spinning')}</p>
            </motion.div>
          )}

          {phase === 'revealing' && (
            <motion.div
              key="revealing"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="relative w-64 h-64 mx-auto mb-8 glow-effect rounded-2xl bg-gray-800 flex items-center justify-center"
              >
                <div className="w-40 h-40 bg-gray-700 rounded-xl blur-xl" />
              </motion.div>
              <p className="text-2xl font-bold text-white">{t('cases.opening_reveal')}</p>
            </motion.div>
          )}

          {phase === 'complete' && item && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <p className="text-3xl font-bold mb-4">
                <span className="text-yellow-400">{t('cases.you_won')}</span>
              </p>
              
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: 360 }}
                transition={{ duration: 1 }}
                className={`relative w-64 h-64 mx-auto mb-6 rounded-2xl bg-gray-800 flex items-center justify-center border-4 rarity-${item.rarity}`}
              >
                <img
                  src={item.image || '/default-item.png'}
                  alt={item.name}
                  className="w-40 h-40 object-contain"
                />
              </motion.div>

              <h3 className={`text-2xl font-bold mb-2 rarity-${item.rarity}`}>
                {item.name}
              </h3>
              <p className="text-yellow-400 text-xl font-bold mb-8">
                {parseFloat(item.price).toFixed(2)}€
              </p>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={onClose}
                  className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl text-white font-semibold transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={onClose}
                  className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl text-black font-bold hover:from-yellow-400 hover:to-orange-400 transition-all"
                >
                  {t('cases.open_case')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
