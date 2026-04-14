import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { caseService } from '../services/caseService';
import CaseGrid from '../components/cases/CaseGrid';
import CaseOpening from '../components/cases/CaseOpening';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

const CasesPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedCase, setSelectedCase] = useState(null);
  const [isOpening, setIsOpening] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: 'popular',
  });

  // Fetch cases
  const { data: casesData, isLoading } = useQuery(
    ['cases', filters],
    () => caseService.getAllCases(filters),
    {
      keepPreviousData: true,
    }
  );

  // Fetch categories
  const { data: categories } = useQuery('categories', caseService.getCategories);

  const handleOpenCase = (caseId) => {
    const caseData = casesData?.cases?.find((c) => c.id === caseId);
    if (caseData) {
      setSelectedCase(caseData);
      setIsOpening(true);
    }
  };

  const handleViewCase = (caseId) => {
    navigate(`/cases/${caseId}`);
  };

  const handleCloseOpening = () => {
    setIsOpening(false);
    setSelectedCase(null);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {t('cases.title')}
          </h1>
          <p className="text-gray-400">{t('cases.subtitle')}</p>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder={t('cases.search_placeholder')}
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="pl-10 pr-8 py-2 bg-dark-700 border border-dark-600 rounded-xl text-white focus:outline-none focus:border-primary-500 appearance-none cursor-pointer"
              >
                <option value="">{t('cases.all_categories')}</option>
                {categories?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div className="flex gap-2">
              <input
                type="number"
                placeholder={t('cases.min_price')}
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-24 px-3 py-2 bg-dark-700 border border-dark-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
              <input
                type="number"
                placeholder={t('cases.max_price')}
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-24 px-3 py-2 bg-dark-700 border border-dark-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            {/* Sort */}
            <div className="relative">
              <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <select
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="pl-10 pr-8 py-2 bg-dark-700 border border-dark-600 rounded-xl text-white focus:outline-none focus:border-primary-500 appearance-none cursor-pointer"
              >
                <option value="popular">{t('cases.sort_popular')}</option>
                <option value="newest">{t('cases.sort_newest')}</option>
                <option value="price_asc">{t('cases.sort_price_asc')}</option>
                <option value="price_desc">{t('cases.sort_price_desc')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cases Grid */}
        <CaseGrid
          cases={casesData?.cases}
          isLoading={isLoading}
          onCaseOpen={handleOpenCase}
          onCaseView={handleViewCase}
        />

        {/* Case Opening Modal */}
        {isOpening && selectedCase && (
          <CaseOpening
            caseData={selectedCase}
            onClose={handleCloseOpening}
            onComplete={(item) => {
              console.log('Won item:', item);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default CasesPage;
