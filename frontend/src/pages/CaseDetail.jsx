import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import OpeningModal from '../components/cases/OpeningModal';
import api from '../services/api';

export default function CaseDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user, updateBalance } = useAuth();
  const [caseItem, setCaseItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOpening, setIsOpening] = useState(false);
  const [openedItem, setOpenedItem] = useState(null);

  useEffect(() => {
    fetchCase();
  }, [id]);

  const fetchCase = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/cases/${id}`);
      setCaseItem(response.data);
    } catch (error) {
      console.error('Failed to fetch case:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCase = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    if (user.balance < caseItem.price) {
      alert('Insufficient balance. Please deposit.');
      return;
    }

    try {
      setIsOpening(true);
      const response = await api.post(`/cases/${id}/open`);
      setOpenedItem(response.data.item);
      updateBalance(response.data.newBalance);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to open case');
      setIsOpening(false);
    }
  };

  const closeModal = () => {
    setIsOpening(false);
    setOpenedItem(null);
  };

  if (loading) return <Loader />;
  if (!caseItem) return <div className="text-center py-16 text-gray-400">Case not found</div>;

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
        <div className="flex flex-col items-center">
          <div className="w-64 h-64 flex items-center justify-center bg-gray-800/50 rounded-2xl mb-6">
            <img
              src={caseItem.image || '/default-case.png'}
              alt={caseItem.name}
              className="w-48 h-48 object-contain animate-float"
            />
          </div>
          
          <button
            onClick={handleOpenCase}
            disabled={isOpening}
            className="w-full max-w-md px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl text-black font-bold text-xl hover:from-yellow-400 hover:to-orange-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-yellow-500/30"
          >
            {t('cases.open_case')} - {parseFloat(caseItem.price).toFixed(2)}€
          </button>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-white mb-4">{caseItem.name}</h1>
          <p className="text-gray-400 mb-6">{caseItem.description}</p>
          
          <div className="flex gap-6 mb-8">
            <div>
              <p className="text-gray-400 text-sm">{t('common.price')}</p>
              <p className="text-2xl font-bold text-yellow-400">{parseFloat(caseItem.price).toFixed(2)}€</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('common.rtp')}</p>
              <p className="text-2xl font-bold text-green-400">{caseItem.rtp}%</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('common.items')}</p>
              <p className="text-2xl font-bold text-white">{caseItem.Items?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-2xl font-bold text-white mb-6">Items in this case</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {caseItem.Items?.map((item) => (
            <div
              key={item.id}
              className={`bg-gray-800/50 rounded-lg p-3 border border-t-4 rarity-${item.rarity}`}
            >
              <img
                src={item.image || '/default-item.png'}
                alt={item.name}
                className="w-full aspect-square object-contain mb-2"
              />
              <p className="text-white text-xs font-medium truncate">{item.name}</p>
              <p className="text-yellow-400 text-xs font-bold">{parseFloat(item.price).toFixed(2)}€</p>
            </div>
          ))}
        </div>
      </section>

      {isOpening && (
        <OpeningModal
          caseItem={caseItem}
          item={openedItem}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
