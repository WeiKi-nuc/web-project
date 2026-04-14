import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, VolumeX, Zap } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

const CaseOpening = ({ caseData, onClose, onComplete }) => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const [isOpening, setIsOpening] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [items, setItems] = useState([]);
  const spinnerRef = useRef(null);

  // Generate spinner items
  useEffect(() => {
    if (caseData?.items) {
      const spinnerItems = [];
      for (let i = 0; i < 50; i++) {
        const randomItem = caseData.items[Math.floor(Math.random() * caseData.items.length)];
        spinnerItems.push(randomItem);
      }
      setItems(spinnerItems);
    }
  }, [caseData]);

  // Listen for socket events
  useEffect(() => {
    if (!socket) return;

    socket.on('case:opening', (data) => {
      setIsOpening(true);
      startAnimation(data);
    });

    socket.on('case:result', (data) => {
      setResult(data.item);
      setTimeout(() => {
        setShowResult(true);
        onComplete?.(data.item);
      }, 1000);
    });

    socket.on('case:error', (error) => {
      console.error('Case opening error:', error);
      setIsOpening(false);
    });

    return () => {
      socket.off('case:opening');
      socket.off('case:result');
      socket.off('case:error');
    };
  }, [socket, onComplete]);

  const startAnimation = (data) => {
    // Start the spinner animation
    if (spinnerRef.current) {
      spinnerRef.current.style.transition = `transform ${data.duration}ms cubic-bezier(0.25, 0.1, 0.25, 1)`;
      spinnerRef.current.style.transform = `translateX(-${data.animationData.finalPosition}px)`;
    }
  };

  const handleOpen = () => {
    if (!socket || isOpening) return;
    socket.emit('case:open', { caseId: caseData.id });
  };

  const handleQuickOpen = () => {
    if (!socket) return;
    socket.emit('case:quickOpen', { caseId: caseData.id });
  };

  const getRarityColor = (rarity) => {
    const colors = {
      consumer: '#b0c3d9',
      industrial: '#5e98d9',
      milspec: '#4b69ff',
      restricted: '#8847ff',
      classified: '#d32ce6',
      covert: '#eb4b4b',
      contraband: '#ffae00',
    };
    return colors[rarity] || '#b0c3d9';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-4xl bg-dark-800 rounded-3xl border border-dark-700 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-dark-700">
            <div>
              <h2 className="text-2xl font-bold text-white">{caseData?.name}</h2>
              <p className="text-gray-400">${caseData?.price?.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                className="p-2 rounded-xl bg-dark-700 hover:bg-dark-600 transition-colors"
              >
                {isSoundEnabled ? (
                  <Volume2 className="w-5 h-5 text-gray-400" />
                ) : (
                  <VolumeX className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-dark-700 hover:bg-red-500/20 hover:text-red-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Spinner Area */}
          <div className="relative py-12 bg-gradient-to-b from-dark-800 to-dark-900">
            {/* Center Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-primary-500 shadow-lg shadow-primary-500/50 z-10" />
            
            {/* Spinner Container */}
            <div className="overflow-hidden">
              <div
                ref={spinnerRef}
                className="flex gap-2 px-[50%]"
                style={{ transform: 'translateX(0)' }}
              >
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="flex-shrink-0 w-32 h-32 bg-dark-700 rounded-xl border-2 flex items-center justify-center"
                    style={{ borderColor: getRarityColor(item.rarity) }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Controls */}
          {!isOpening && !showResult && (
            <div className="p-6 border-t border-dark-700 space-y-4">
              <div className="flex gap-4">
                <button
                  onClick={handleOpen}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 text-lg py-4"
                >
                  <Zap className="w-5 h-5" />
                  {t('cases.open_case')}
                </button>
                <button
                  onClick={handleQuickOpen}
                  className="px-6 py-4 bg-dark-700 hover:bg-dark-600 text-white font-semibold rounded-xl transition-colors"
                >
                  {t('cases.quick_open')}
                </button>
              </div>
              <p className="text-center text-gray-500 text-sm">
                {t('cases.opening_disclaimer')}
              </p>
            </div>
          )}

          {/* Result Modal */}
          {showResult && result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ y: 50 }}
                animate={{ y: 0 }}
                className="text-center p-8"
              >
                <motion.div
                  animate={{ 
                    rotate: [0, -10, 10, -10, 10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 0.5 }}
                  className="w-48 h-48 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                  style={{ 
                    background: `linear-gradient(135deg, ${getRarityColor(result.rarity)}20, ${getRarityColor(result.rarity)}40)`,
                    border: `2px solid ${getRarityColor(result.rarity)}`,
                    boxShadow: `0 0 60px ${getRarityColor(result.rarity)}40`
                  }}
                >
                  <img
                    src={result.image}
                    alt={result.name}
                    className="w-32 h-32 object-contain drop-shadow-2xl"
                  />
                </motion.div>
                <h3 className="text-3xl font-bold text-white mb-2">{result.name}</h3>
                <p className="text-xl" style={{ color: getRarityColor(result.rarity) }}>
                  {t(`rarity.${result.rarity}`)}
                </p>
                <p className="text-2xl font-bold text-green-400 mt-4">
                  ${result.price?.toFixed(2)}
                </p>
                <div className="flex gap-4 mt-8 justify-center">
                  <button
                    onClick={onClose}
                    className="btn-secondary"
                  >
                    {t('cases.claim')}
                  </button>
                  <button
                    onClick={() => {
                      setShowResult(false);
                      setIsOpening(false);
                      setResult(null);
                    }}
                    className="btn-primary"
                  >
                    {t('cases.open_again')}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CaseOpening;
