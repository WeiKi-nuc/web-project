import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiSettings, FiLogOut, FiBox, FiGift, FiChevronDown } from 'react-icons/fi';
import { useAuthStore } from '../stores/authStore';

const UserMenu: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  if (!user) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-300 hover:bg-dark-200 transition-colors"
      >
        <img
          src={user.avatar_url || '/default-avatar.png'}
          alt={user.username}
          className="w-8 h-8 rounded-full"
        />
        <span className="text-sm font-medium text-white hidden sm:block">
          {user.username}
        </span>
        <FiChevronDown className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-2 w-56 bg-dark-400 rounded-lg border border-dark-200 shadow-xl z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-dark-200">
              <p className="text-white font-medium">{user.username}</p>
              <p className="text-gray-400 text-sm">{t('user.member_since', { date: new Date(user.created_at).getFullYear() })}</p>
            </div>

            <div className="p-2">
              <MenuItem
                to="/profile"
                icon={FiUser}
                onClick={() => setIsOpen(false)}
              >
                {t('user.profile')}
              </MenuItem>
              <MenuItem
                to="/inventory"
                icon={FiBox}
                onClick={() => setIsOpen(false)}
              >
                {t('user.inventory')}
              </MenuItem>
              <MenuItem
                to="/affiliate"
                icon={FiGift}
                onClick={() => setIsOpen(false)}
              >
                {t('user.affiliate')}
              </MenuItem>
              {user.role === 'admin' && (
                <MenuItem
                  to="/admin"
                  icon={FiSettings}
                  onClick={() => setIsOpen(false)}
                >
                  {t('user.admin_panel')}
                </MenuItem>
              )}
            </div>

            <div className="p-2 border-t border-dark-200">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <FiLogOut className="w-5 h-5" />
                <span className="text-sm">{t('auth.logout')}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MenuItem: React.FC<{
  to: string;
  icon: React.FC<{ className?: string }>;
  children: React.ReactNode;
  onClick: () => void;
}> = ({ to, icon: Icon, children, onClick }) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2 text-gray-300 hover:text-white hover:bg-dark-300 rounded-lg transition-colors"
    >
      <Icon className="w-5 h-5" />
      <span className="text-sm">{children}</span>
    </Link>
  );
};

export default UserMenu;
