import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import CaseCard from './CaseCard';
import LoadingSpinner from '../common/LoadingSpinner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

const CaseGrid = ({ cases, isLoading, onCaseOpen, onCaseView }) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!cases || cases.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-xl font-semibold text-white mb-2">
          {t('cases.no_cases')}
        </h3>
        <p className="text-gray-400">{t('cases.try_different_filters')}</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      {cases.map((caseItem) => (
        <motion.div key={caseItem.id} variants={itemVariants}>
          <CaseCard
            id={caseItem.id}
            name={caseItem.name}
            price={caseItem.price}
            image={caseItem.image}
            items={caseItem.items}
            isHot={caseItem.isHot}
            isNew={caseItem.isNew}
            onOpen={onCaseOpen}
            onView={onCaseView}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default CaseGrid;
