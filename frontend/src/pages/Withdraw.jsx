import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Withdraw() {
  const { t } = useTranslation();

  return (
    <div className="max-w-2xl mx-auto text-center">
      <h1 className="text-3xl font-bold text-white mb-8">{t('inventory.withdraw')}</h1>
      
      <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700">
        <span className="text-6xl mb-6 block">📤</span>
        <p className="text-gray-400 mb-6">
          Go to your inventory, select an item and click "Withdraw"
        </p>
        <Link
          to="/inventory"
          className="inline-flex px-8 py-3 bg-yellow-500 hover:bg-yellow-400 rounded-lg text-black font-semibold transition-colors"
        >
          Go to Inventory
        </Link>
      </div>
    </div>
  );
}
