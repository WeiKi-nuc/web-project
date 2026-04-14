import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CaseCard from '../components/cases/CaseCard';
import Loader from '../components/common/Loader';
import api from '../services/api';

export default function Cases() {
  const { t } = useTranslation();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const categories = [
    { value: 'all', label: t('cases.all') },
    { value: 'standard', label: t('cases.standard') },
    { value: 'premium', label: t('cases.premium') },
    { value: 'exclusive', label: t('cases.exclusive') },
    { value: 'knife', label: t('cases.knife') },
  ];

  useEffect(() => {
    fetchCases();
  }, [category]);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'all') params.category = category;
      
      const response = await api.get('/cases', { params });
      setCases(response.data.data);
    } catch (error) {
      console.error('Failed to fetch cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCases = cases.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-6">{t('nav.cases')}</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`px-4 py-2 rounded-lg transition-all font-medium ${
                  category === cat.value
                    ? 'bg-yellow-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          
          <input
            type="text"
            placeholder={t('cases.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-yellow-500 ml-auto w-full sm:w-64"
          />
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : filteredCases.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCases.map((caseItem) => (
            <CaseCard key={caseItem.id} {...caseItem} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">{t('cases.no_results')}</p>
        </div>
      )}
    </div>
  );
}
