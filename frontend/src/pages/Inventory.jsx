import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/inventory/ItemCard';
import Loader from '../components/common/Loader';
import api from '../services/api';

export default function Inventory() {
  const { t } = useTranslation();
  const { updateBalance } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('available');

  useEffect(() => {
    fetchInventory();
  }, [filter]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/inventory', { params: { status: filter } });
      setItems(response.data.items);
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSell = async (itemId) => {
    try {
      const response = await api.post(`/inventory/${itemId}/sell`);
      updateBalance(response.data.newBalance);
      setItems(items.filter(i => i.id !== itemId));
    } catch (error) {
      console.error('Failed to sell item:', error);
    }
  };

  const handleWithdraw = async (itemId) => {
    try {
      const tradeUrl = prompt(t('profile.trade_url'));
      if (tradeUrl) {
        await api.post(`/inventory/${itemId}/withdraw`, { tradeUrl });
        alert('Withdrawal request submitted!');
        fetchInventory();
      }
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to withdraw');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-6">{t('inventory.title')}</h1>
        
        <div className="flex gap-2 mb-6">
          {['available', 'withdrawn', 'sold'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg transition-all font-medium capitalize ${
                filter === status
                  ? 'bg-yellow-500 text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {t(`inventory.${status}`) || status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((invItem) => (
            <ItemCard
              key={invItem.id}
              {...invItem}
              item={invItem.Item}
              onSell={handleSell}
              onWithdraw={handleWithdraw}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <span className="text-6xl mb-4 block">📦</span>
          <p className="text-gray-400 text-lg">{t('inventory.empty')}</p>
        </div>
      )}
    </div>
  );
}
