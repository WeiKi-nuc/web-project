import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiHome, FiBox, FiGamepad, FiGift, FiTrendingUp, FiUser, FiSettings } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuthStore();

  const menuItems = [
    { path: '/', icon: FiHome, label: t('sidebar.home') },
    { path: '/cases', icon: FiBox, label: t('sidebar.cases') },
    { path: '/games', icon: FiGamepad, label: t('sidebar.games') },
    { path: '/giveaways', icon: FiGift, label: t('sidebar.giveaways') },
    { path: '/top', icon: FiTrendingUp, label: t('sidebar.top') },
  ];

  const userMenuItems = [
    { path: '/profile', icon: FiUser, label: t('sidebar.profile') },
    { path: '/inventory', icon: FiBox, label: t('sidebar.inventory') },
    { path: '/history', icon: FiSettings, label: t('sidebar.history') },
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-dark-400 border-r border-dark-200 
                   transform transition-transform duration-300 ease-in-out z-40
                   ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item) => (
              <NavItem
                key={item.path}
                {...item}
                isActive={location.pathname === item.path}
                onClick={onClose}
              />
            ))}
          </nav>

          {user && (
            <div className="p-4 border-t border-dark-200">
              <p className="text-xs text-gray-500 uppercase mb-2">{t('sidebar.account')}</p>
              <nav className="space-y-1">
                {userMenuItems.map((item) => (
                  <NavItem
                    key={item.path}
                    {...item}
                    isActive={location.pathname === item.path}
                    onClick={onClose}
                  />
                ))}
              </nav>
            </div>
          )}

          <div className="p-4 border-t border-dark-200">
            <div className="card p-4 bg-gradient-to-br from-primary-500/10 to-purple-500/10">
              <h4 className="text-white font-semibold mb-2">{t('sidebar.promo_title')}</h4>
              <p className="text-gray-400 text-sm mb-3">{t('sidebar.promo_desc')}</p>
              <input
                type="text"
                readOnly
                value="DODEPCS"
                className="input text-center text-sm"
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

const NavItem: React.FC<{
  path: string;
  icon: React.FC<{ className?: string }>;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ path, icon: Icon, label, isActive, onClick }) => {
  return (
    <Link
      to={path}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
        isActive
          ? 'bg-primary-500/10 text-primary-400'
          : 'text-gray-400 hover:text-white hover:bg-dark-300'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </Link>
  );
};

export default Sidebar;
