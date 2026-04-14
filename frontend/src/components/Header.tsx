import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../stores/authStore';
import LanguageSelector from './LanguageSelector';
import UserMenu from './UserMenu';
import Balance from './Balance';
import { FiMenu, FiMessageCircle } from 'react-icons/fi';

interface HeaderProps {
  onMenuClick: () => void;
  onChatClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, onChatClick }) => {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 bg-dark-400/95 backdrop-blur-sm border-b border-dark-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              <FiMenu size={24} />
            </button>
            
            <Link to="/" className="flex items-center gap-2">
              <img 
                src="/logo.svg" 
                alt="DodePCS" 
                className="h-8 w-8"
              />
              <span className="text-xl font-bold gradient-text hidden sm:block">
                DodePCS
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <NavLink to="/cases">{t('nav.cases')}</NavLink>
            <NavLink to="/games">{t('nav.games')}</NavLink>
            <NavLink to="/giveaways">{t('nav.giveaways')}</NavLink>
            <NavLink to="/top">{t('nav.top')}</NavLink>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <>
                <Balance />
                <button
                  onClick={onChatClick}
                  className="p-2 text-gray-400 hover:text-white relative"
                >
                  <FiMessageCircle size={20} />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary-500 rounded-full" />
                </button>
              </>
            )}
            
            <LanguageSelector />
            
            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <Link
                to="/login"
                className="btn-primary"
              >
                {t('auth.login')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

const NavLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors ${
        isActive 
          ? 'text-primary-400' 
          : 'text-gray-400 hover:text-white'
      }`}
    >
      {children}
    </Link>
  );
};

export default Header;
