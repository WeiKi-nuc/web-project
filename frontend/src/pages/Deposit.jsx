import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Deposit() {
  const { t } = useTranslation();
  const [amount, setAmount] = useState(25);
  const [method, setMethod] = useState('card');

  const amounts = [10, 25, 50, 100, 250, 500];
  const methods = [
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
    { id: 'crypto', name: 'Cryptocurrency', icon: '₿' },
    { id: 'apple', name: 'Apple Pay', icon: '🍎' },
    { id: 'google', name: 'Google Pay', icon: '📱' },
  ];

  const bonuses = {
    10: 0,
    25: 5,
    50: 10,
    100: 15,
    250: 20,
    500: 30,
  };

  const handleDeposit = () => {
    alert(`Deposit of ${amount}€ with ${method} method. (Demo)
In production, this would redirect to payment gateway.`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8 text-center">{t('deposit.title')}</h1>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">{t('deposit.select_amount')}</h3>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {amounts.map((amt) => (
            <button
              key={amt}
              onClick={() => setAmount(amt)}
              className={`p-4 rounded-lg font-bold transition-all relative ${
                amount === amt
                  ? 'bg-yellow-500 text-black'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              {amt}€
              {bonuses[amt] > 0 && (
                <span className="absolute -top-2 -right-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                  +{bonuses[amt]}%
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="text-green-400 text-sm text-center">
          {bonuses[amount] > 0 && `+${bonuses[amount]}% bonus included!`}
        </p>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">{t('deposit.payment_method')}</h3>
        <div className="grid grid-cols-2 gap-3">
          {methods.map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`p-4 rounded-lg font-medium transition-all flex items-center gap-3 ${
                method === m.id
                  ? 'bg-yellow-500/20 text-yellow-400 border-2 border-yellow-500'
                  : 'bg-gray-700 text-white hover:bg-gray-600 border-2 border-transparent'
              }`}
            >
              <span className="text-2xl">{m.icon}</span>
              <span>{m.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <div className="flex justify-between text-lg mb-4">
          <span className="text-gray-400">Total:</span>
          <span className="font-bold text-yellow-400">
            {amount}€
          </span>
        </div>
        <button
          onClick={handleDeposit}
          className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl text-black font-bold text-lg hover:from-yellow-400 hover:to-orange-400 transition-all"
        >
          {t('deposit.title')} {amount}€
        </button>
        <p className="text-gray-500 text-sm text-center mt-4">{t('deposit.min_deposit')}</p>
      </div>
    </div>
  );
}
