import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlay, FiTrendingUp, FiGift, FiUsers } from 'react-icons/fi';
import CaseCard from '../components/cases/CaseCard';
import RecentDrops from '../components/cases/RecentDrops';
import { useQuery } from 'react-query';
import api from '../services/api';

const Home: React.FC = () => {
  const { t } = useTranslation();
  
  const { data: casesData } = useQuery('featured-cases', () =>
    api.get('/cases?limit=6').then((res) => res.data.cases)
  );

  const stats = [
    { icon: FiPlay, value: '1,234,567', label: t('home.stats.cases_opened') },
    { icon: FiTrendingUp, value: '$12.5M', label: t('home.stats.total_wagered') },
    { icon: FiGift, value: '98,765', label: t('home.stats.items_won') },
    { icon: FiUsers, value: '45,678', label: t('home.stats.active_users') },
  ];

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-purple-600 to-pink-600 p-8 md:p-12">
        <div className="absolute inset-0 bg-noise opacity-20" />
        <div className="relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-bold text-white mb-4"
          >
            {t('home.hero.title')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-white/80 mb-8 max-w-2xl"
          >
            {t('home.hero.subtitle')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/cases" className="btn-gold">
              {t('home.hero.cta')}
            </Link>
            <Link to="/how-it-works" className="btn-secondary">
              {t('home.hero.learn_more')}
            </Link>
          </motion.div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-6 text-center"
            >
              <stat.icon className="w-8 h-8 text-primary-400 mx-auto mb-3" />
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-gray-400 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">{t('home.featured_cases')}</h2>
          <Link to="/cases" className="text-primary-400 hover:text-primary-300 transition-colors">
            {t('common.view_all')} →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {casesData?.map((caseItem: any, index: number) => (
            <motion.div
              key={caseItem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <CaseCard caseData={caseItem} />
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-white mb-6">{t('home.recent_drops')}</h2>
        <RecentDrops />
      </section>
    </div>
  );
};

export default Home;
