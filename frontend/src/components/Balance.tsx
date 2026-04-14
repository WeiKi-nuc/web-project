import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../stores/authStore';

const Balance: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  if (!user) return null;

  const formatBalance = (balance: number) => {
    return balance.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-dark-300 rounded-lg">
      <img src="/icons/coin.svg" alt="Coin" className="w-5 h-5" />
      <span className="text-white font-semibold">
        {formatBalance(user.balance)}
      </span>
      <span className="text-gray-400 text-sm">₮</span>
    </div>
  );
};

export default Balance;
