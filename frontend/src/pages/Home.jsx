import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CaseCard from '../components/cases/CaseCard';
import LiveFeed from '../components/cases/LiveFeed';
import api from '../services/api';
import Loader from '../components/common/Loader';

export default function Home() {
  const { t } = useTranslation();
  const [featuredCases, setFeaturedCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedCases();
  }, []);

  const fetchFeaturedCases = async () => {
    try {
      const response = await api.get('/cases', { params: { limit: 8 } });
      setFeaturedCases(response.data.data);
    } catch (error) {
      console.error('Failed to fetch cases:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-12">
      <section className="text-center py-12">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-6xl font-bold mb-6"
        >
          <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
            Open CS2 Cases
          </span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-400 max-w-2xl mx-auto mb-8"
        >
          {t('home.hero_description')}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Link
            to="/cases"
            className="inline-flex px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl text-black font-bold text-lg hover:from-yellow-400 hover:to-orange-400 transition-all shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50"
          >
            {t('home.browse_cases')}
          </Link>
        </motion.div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">{t('home.featured_cases')}</h2>
          <Link to="/cases" className="text-yellow-400 hover:text-yellow-300 transition-colors">
            {t('home.view_all')} →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredCases.slice(0, 4).map((caseItem) => (
            <CaseCard key={caseItem.id} {...caseItem} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-white mb-6">{t('home.live_openings')}</h2>
        <LiveFeed />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: '⚡', title: t('home.instant_withdraw'), desc: t('home.instant_withdraw_desc') },
          { icon: '🎲', title: t('home.provably_fair'), desc: t('home.provably_fair_desc') },
          { icon: '🔒', title: t('home.secure'), desc: t('home.secure_desc') },
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 hover:border-yellow-500/50 transition-all"
          >
            <span className="text-4xl mb-4 block">{feature.icon}</span>
            <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
            <p className="text-gray-400">{feature.desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
