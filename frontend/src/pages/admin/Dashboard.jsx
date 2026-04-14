import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/statistics');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { path: '/admin/users', label: 'User Management', icon: '👥' },
    { path: '/admin/cases', label: 'Case Management', icon: '📦' },
    { path: '/admin/transactions', label: 'Transactions', icon: '💳' },
  ];

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {Object.entries(stats || {}).map(([key, value]) => (
          <div key={key} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <p className="text-3xl font-bold text-yellow-400">{value}</p>
            <p className="text-gray-400 mt-1 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 hover:border-yellow-500/50 transition-all flex items-center gap-4"
          >
            <span className="text-4xl">{item.icon}</span>
            <span className="text-lg font-semibold text-white">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
