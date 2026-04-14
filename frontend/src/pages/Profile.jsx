import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import api from '../services/api';

export default function Profile() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tradeUrl, setTradeUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStats();
    if (user?.tradeUrl) setTradeUrl(user.tradeUrl);
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/users/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTradeUrl = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.post('/inventory/trade-url', { tradeUrl });
      alert('Trade URL updated!');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8">{t('profile.title')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || '/default-avatar.png'}
              alt=""
              className="w-16 h-16 rounded-full"
            />
            <div>
              <h3 className="text-xl font-bold text-white">{user?.username}</h3>
              <p className="text-yellow-400 font-bold">{parseFloat(user?.balance || 0).toFixed(2)}€</p>
            </div>
          </div>
        </div>

        {['totalOpenings', 'totalSpent', 'inventoryCount'].map((key, i) => (
          <div key={key} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 text-center">
            <p className="text-3xl font-bold text-yellow-400">{stats?.[key] || 0}</p>
            <p className="text-gray-400 mt-1">{t(`profile.${key}`)}</p>
          </div>
        ))}
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">{t('profile.update_trade_url')}</h3>
        <form onSubmit={updateTradeUrl} className="flex gap-4">
          <input
            type="text"
            value={tradeUrl}
            onChange={(e) => setTradeUrl(e.target.value)}
            placeholder="https://steamcommunity.com/tradeoffer/new/..."
            className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-yellow-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 rounded-lg text-black font-semibold transition-colors disabled:opacity-50"
          >
            {saving ? '...' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  );
}
