import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface CaseCardProps {
  caseData: {
    id: number;
    name: string;
    slug: string;
    image_url: string;
    price: number;
    rtp: number;
    category: string;
  };
  onOpen?: (id: number) => void;
}

const CaseCard: React.FC<CaseCardProps> = ({ caseData, onOpen }) => {
  const { t } = useTranslation();

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="card-hover overflow-hidden group"
    >
      <Link to={`/cases/${caseData.slug}`}>
        <div className="relative aspect-square bg-gradient-case overflow-hidden">
          <img
            src={caseData.image_url}
            alt={caseData.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-lg font-semibold text-white">{caseData.name}</h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-white">
                {caseData.price.toFixed(2)}₮
              </span>
              <span className="text-xs text-gray-400">
                RTP: {caseData.rtp}%
              </span>
            </div>
          </div>
        </div>
      </Link>
      
      <div className="p-4">
        <button
          onClick={() => onOpen?.(caseData.id)}
          className="w-full btn-primary"
        >
          {t('cases.open_case')}
        </button>
      </div>
    </motion.div>
  );
};

export default CaseCard;
