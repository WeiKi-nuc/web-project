import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function BalanceDisplay() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Link 
      to="/deposit"
      className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg hover:bg-gray-700 transition-colors"
    >
      <span className="text-yellow-400 font-bold">
        {parseFloat(user.balance).toFixed(2)}€
      </span>
      <span className="text-green-400 text-xs hover:underline">
        +{t('nav.deposit')}
      </span>
    </Link>
  );
}
